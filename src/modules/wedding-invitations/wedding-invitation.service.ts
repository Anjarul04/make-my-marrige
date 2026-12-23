import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { AppError } from "@/lib/app-error";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/user.model";
import { Wedding } from "@/models/wedding.model";
import { WeddingInvitation } from "@/models/wedding-invitation.model";
import { sendWeddingManagerInvitationEmail } from "./wedding-invitation.email";
import type { CreateWeddingInvitationInput } from "./wedding-invitation.schemas";

const INVITATION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

function hashInvitationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function currentInvitationStatus(invitation: {
  acceptedAt?: Date | null;
  declinedAt?: Date | null;
  revokedAt?: Date | null;
  expiresAt: Date;
}) {
  if (invitation.acceptedAt) return "accepted" as const;
  if (invitation.declinedAt) return "declined" as const;
  if (invitation.revokedAt) return "revoked" as const;
  if (invitation.expiresAt.getTime() <= Date.now()) return "expired" as const;
  return "pending" as const;
}

export type InvitationStatus = ReturnType<typeof currentInvitationStatus>;

export type InvitationPreview = {
  id: string;
  status: InvitationStatus;
  email: string;
  role: "manager";
  inviterName: string;
  weddingId: string;
  weddingTitle: string;
  weddingDate: string;
  weddingLocation: string;
};

export type WeddingTeamSummary = {
  weddingTitle: string;
  owner: { id: string; fullName: string; email: string };
  managers: Array<{ id: string; fullName: string; email: string }>;
  invitations: Array<{
    id: string;
    email: string;
    role: "manager";
    status: InvitationStatus;
    invitedByName: string;
    expiresAt: Date;
    createdAt: Date;
  }>;
};

export async function createWeddingInvitation(
  ownerId: string,
  weddingId: string,
  input: CreateWeddingInvitationInput,
  appOrigin: string,
) {
  await connectToDatabase();
  const configuredOrigin = new URL(appOrigin);
  if (
    process.env.NODE_ENV === "production" &&
    configuredOrigin.protocol !== "https:"
  ) {
    throw new AppError(
      "Set APP_BASE_URL to the deployed HTTPS application URL before sending invitations.",
      "INVITATION_URL_NOT_CONFIGURED",
      503,
    );
  }
  if (!Types.ObjectId.isValid(ownerId) || !Types.ObjectId.isValid(weddingId)) {
    throw new AppError(
      "Wedding workspace not found.",
      "WEDDING_NOT_FOUND",
      404,
    );
  }

  const [owner, wedding] = await Promise.all([
    User.findOne({ _id: ownerId, status: "active" }).select("fullName email"),
    Wedding.findOne({ _id: weddingId, ownerId, status: "active" }),
  ]);
  if (!owner || !wedding) {
    throw new AppError(
      "Only the wedding owner can invite managers.",
      "FORBIDDEN",
      403,
    );
  }
  if (owner.email === input.email) {
    throw new AppError("You already manage this wedding.", "SELF_INVITE", 409);
  }

  const existingUser = await User.findOne({ email: input.email }).select("_id");
  if (
    existingUser &&
    (wedding.ownerId.equals(existingUser._id) ||
      wedding.managerIds.some((managerId: Types.ObjectId) =>
        managerId.equals(existingUser._id),
      ))
  ) {
    throw new AppError(
      "This person already has access to your wedding.",
      "ALREADY_A_MEMBER",
      409,
    );
  }

  const outstanding = await WeddingInvitation.findOne({
    weddingId: wedding._id,
    email: input.email,
    acceptedAt: null,
    declinedAt: null,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
  if (outstanding) {
    throw new AppError(
      "An active invitation has already been sent to this email.",
      "INVITATION_ALREADY_EXISTS",
      409,
    );
  }

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + INVITATION_LIFETIME_MS);
  const invitation = await WeddingInvitation.create({
    weddingId: wedding._id,
    invitedBy: owner._id,
    email: input.email,
    role: "manager",
    tokenHash: hashInvitationToken(token),
    expiresAt,
  });
  const weddingTitle =
    wedding.weddingTitle?.trim() ||
    `The Wedding of ${wedding.brideName} & ${wedding.groomName}`;
  const inviteUrl = `${appOrigin}/invite/${token}`;
  let emailSent = false;

  try {
    emailSent = await sendWeddingManagerInvitationEmail({
      email: input.email,
      inviterName: owner.fullName,
      weddingTitle,
      inviteUrl,
      expiresAt,
      idempotencyKey: invitation._id.toString(),
    });
  } catch (error) {
    try {
      await WeddingInvitation.deleteOne({ _id: invitation._id });
    } catch (cleanupError) {
      console.error("Failed to clean up unsent wedding invitation.", {
        name:
          cleanupError instanceof Error ? cleanupError.name : "UnknownError",
      });
    }
    if (error instanceof AppError) throw error;
    throw new AppError(
      "We couldn’t send the invitation email. Please try again.",
      "EMAIL_SEND_FAILED",
      502,
    );
  }

  return {
    id: invitation._id.toString(),
    email: invitation.email,
    expiresAt: invitation.expiresAt,
    deliveryMethod: emailSent ? "email" : "link",
    ...(emailSent ? {} : { inviteUrl }),
  };
}

export async function getWeddingInvitationPreview(
  token: string,
): Promise<InvitationPreview | null> {
  await connectToDatabase();
  const invitation = await WeddingInvitation.findOne({
    tokenHash: hashInvitationToken(token),
  }).lean();
  if (!invitation) return null;

  const [owner, wedding] = await Promise.all([
    User.findById(invitation.invitedBy).select("fullName").lean(),
    Wedding.findOne({ _id: invitation.weddingId, status: "active" }).lean(),
  ]);
  if (!owner || !wedding) {
    return {
      id: invitation._id.toString(),
      status: "revoked",
      email: invitation.email,
      role: "manager",
      inviterName: owner?.fullName ?? "The wedding owner",
      weddingId: invitation.weddingId.toString(),
      weddingTitle: "Wedding workspace",
      weddingDate: "",
      weddingLocation: "",
    };
  }

  return {
    id: invitation._id.toString(),
    status: currentInvitationStatus(invitation),
    email: invitation.email,
    role: "manager",
    inviterName: owner.fullName,
    weddingId: wedding._id.toString(),
    weddingTitle:
      wedding.weddingTitle?.trim() ||
      `The Wedding of ${wedding.brideName} & ${wedding.groomName}`,
    weddingDate: wedding.weddingDate,
    weddingLocation: [wedding.location?.city, wedding.location?.state]
      .filter(Boolean)
      .join(", "),
  };
}

export async function acceptWeddingInvitation(
  token: string,
  userId: string,
): Promise<string> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(userId)) {
    throw new AppError(
      "Please sign in to accept this invitation.",
      "UNAUTHORIZED",
      401,
    );
  }
  const mongoSession = await Wedding.startSession();
  let weddingId: string | null = null;

  try {
    await mongoSession.withTransaction(async () => {
      const invitation = await WeddingInvitation.findOne({
        tokenHash: hashInvitationToken(token),
      }).session(mongoSession);
      if (!invitation) {
        throw new AppError(
          "This invitation link is invalid.",
          "INVITATION_INVALID",
          404,
        );
      }
      if (invitation.revokedAt) {
        throw new AppError(
          "This invitation has been revoked.",
          "INVITATION_REVOKED",
          410,
        );
      }
      if (invitation.declinedAt) {
        throw new AppError(
          "This invitation was declined.",
          "INVITATION_DECLINED",
          410,
        );
      }
      if (invitation.expiresAt.getTime() <= Date.now()) {
        throw new AppError(
          "This invitation has expired.",
          "INVITATION_EXPIRED",
          410,
        );
      }

      const user = await User.findOne({
        _id: userId,
        status: "active",
      }).session(mongoSession);
      if (!user) {
        throw new AppError(
          "Please sign in to accept this invitation.",
          "UNAUTHORIZED",
          401,
        );
      }
      if (user.email !== invitation.email) {
        throw new AppError(
          "Sign in with the email address this invitation was sent to.",
          "INVITATION_EMAIL_MISMATCH",
          403,
        );
      }
      if (invitation.acceptedAt) {
        if (invitation.acceptedBy?.equals(user._id)) {
          weddingId = invitation.weddingId.toString();
          return;
        }
        throw new AppError(
          "This invitation has already been used.",
          "INVITATION_USED",
          410,
        );
      }
      const wedding = await Wedding.findOne({
        _id: invitation.weddingId,
        status: "active",
      }).session(mongoSession);
      if (!wedding) {
        throw new AppError(
          "This wedding workspace is no longer available.",
          "WEDDING_NOT_FOUND",
          404,
        );
      }
      if (
        !wedding.managerIds.some((managerId: Types.ObjectId) =>
          managerId.equals(user._id),
        )
      ) {
        wedding.managerIds.push(user._id);
        await wedding.save({ session: mongoSession });
      }
      user.activeWeddingId = wedding._id;
      await user.save({ session: mongoSession });
      invitation.acceptedAt = new Date();
      invitation.acceptedBy = user._id;
      await invitation.save({ session: mongoSession });
      weddingId = wedding._id.toString();
    });
  } finally {
    await mongoSession.endSession();
  }

  if (!weddingId) {
    throw new AppError(
      "Invitation could not be accepted.",
      "INVITATION_ACCEPT_FAILED",
      500,
    );
  }
  return weddingId;
}

export async function declineWeddingInvitation(token: string, userId: string) {
  await connectToDatabase();
  const invitation = await WeddingInvitation.findOne({
    tokenHash: hashInvitationToken(token),
  });
  if (!invitation) {
    throw new AppError(
      "This invitation link is invalid.",
      "INVITATION_INVALID",
      404,
    );
  }
  const user = await User.findOne({ _id: userId, status: "active" }).select(
    "email",
  );
  if (!user)
    throw new AppError("Please sign in to continue.", "UNAUTHORIZED", 401);
  if (user.email !== invitation.email) {
    throw new AppError(
      "Sign in with the email address this invitation was sent to.",
      "INVITATION_EMAIL_MISMATCH",
      403,
    );
  }
  if (currentInvitationStatus(invitation) !== "pending") {
    throw new AppError(
      "This invitation is no longer active.",
      "INVITATION_NOT_ACTIVE",
      410,
    );
  }
  invitation.declinedAt = new Date();
  await invitation.save();
}

export async function getWeddingTeamForOwner(
  ownerId: string,
  weddingId: string,
): Promise<WeddingTeamSummary | null> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(ownerId) || !Types.ObjectId.isValid(weddingId)) {
    return null;
  }
  const wedding = await Wedding.findOne({
    _id: weddingId,
    ownerId,
    status: "active",
  }).lean();
  if (!wedding) return null;

  const [owner, managers, invitations] = await Promise.all([
    User.findById(wedding.ownerId).select("fullName email").lean(),
    User.find({ _id: { $in: wedding.managerIds } })
      .select("fullName email")
      .lean(),
    WeddingInvitation.find({ weddingId: wedding._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
  ]);
  if (!owner) return null;

  const inviterIds = [
    ...new Set(invitations.map((invite) => invite.invitedBy.toString())),
  ];
  const inviters = await User.find({ _id: { $in: inviterIds } })
    .select("fullName")
    .lean();
  const inviterNames = new Map(
    inviters.map((inviter) => [inviter._id.toString(), inviter.fullName]),
  );

  return {
    weddingTitle:
      wedding.weddingTitle?.trim() ||
      `The Wedding of ${wedding.brideName} & ${wedding.groomName}`,
    owner: {
      id: owner._id.toString(),
      fullName: owner.fullName,
      email: owner.email,
    },
    managers: managers.map((manager) => ({
      id: manager._id.toString(),
      fullName: manager.fullName,
      email: manager.email,
    })),
    invitations: invitations.map((invitation) => ({
      id: invitation._id.toString(),
      email: invitation.email,
      role: "manager" as const,
      status: currentInvitationStatus(invitation),
      invitedByName:
        inviterNames.get(invitation.invitedBy.toString()) ?? "Wedding owner",
      expiresAt: invitation.expiresAt,
      createdAt: invitation.createdAt,
    })),
  };
}

export async function revokeWeddingInvitation(
  ownerId: string,
  weddingId: string,
  invitationId: string,
) {
  await connectToDatabase();
  if (
    !Types.ObjectId.isValid(ownerId) ||
    !Types.ObjectId.isValid(weddingId) ||
    !Types.ObjectId.isValid(invitationId)
  ) {
    return false;
  }
  const invitation = await WeddingInvitation.findOne({
    _id: invitationId,
    weddingId,
    acceptedAt: null,
    declinedAt: null,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
  if (!invitation) return false;
  const owner = await Wedding.exists({
    _id: weddingId,
    ownerId,
    status: "active",
  });
  if (!owner) {
    throw new AppError(
      "Only the wedding owner can revoke invitations.",
      "FORBIDDEN",
      403,
    );
  }
  invitation.revokedAt = new Date();
  await invitation.save();
  return true;
}
