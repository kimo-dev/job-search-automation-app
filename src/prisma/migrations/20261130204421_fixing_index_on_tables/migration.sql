-- DropIndex
DROP INDEX "UserCertification_userId_cvId_key";

-- DropIndex
DROP INDEX "UserEducation_userId_cvId_key";

-- DropIndex
DROP INDEX "UserExperience_userId_cvId_key";

-- CreateIndex
CREATE INDEX "UserCertification_userId_cvId_idx" ON "UserCertification"("userId", "cvId");

-- CreateIndex
CREATE INDEX "UserEducation_userId_cvId_idx" ON "UserEducation"("userId", "cvId");

-- CreateIndex
CREATE INDEX "UserExperience_userId_cvId_idx" ON "UserExperience"("userId", "cvId");
