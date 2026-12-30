-- AlterEnum
ALTER TYPE "AutomationTrigger" ADD VALUE 'MEMBER_STATUS_CHANGED';

-- AlterTable
ALTER TABLE "Branch" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Member" ADD COLUMN     "statusChangedAt" TIMESTAMPTZ(3);

-- AlterTable
ALTER TABLE "ScheduledMessage" ADD COLUMN     "contentSid" TEXT,
ADD COLUMN     "contentVariables" JSONB;
