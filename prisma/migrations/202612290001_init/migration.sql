-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Student" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "notes" TEXT,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Class" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "teacher" TEXT,
    "students" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "Class_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" TEXT NOT NULL,
    "title" TEXT,
    "topic" TEXT,
    "grade" TEXT,
    "level" TEXT,
    "deadline" TEXT,
    "instructions" TEXT,
    "notebookEnabled" BOOLEAN NOT NULL DEFAULT true,
    "students" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "questions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "teacher" TEXT,
    "reminders" JSONB,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "assignment" TEXT,
    "text" TEXT,
    "type" TEXT,
    "options" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "answer" JSONB,
    "solution" TEXT,
    "shape" INTEGER,
    "drawing" JSONB,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" TEXT NOT NULL,
    "assignment" TEXT,
    "student" TEXT,
    "answers" JSONB,
    "score" DOUBLE PRECISION,
    "total" DOUBLE PRECISION,
    "date" TIMESTAMP(3),
    "duration" DOUBLE PRECISION,
    "manual" JSONB,
    "feedback" TEXT,
    "pending" BOOLEAN,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubmissionArchive" (
    "id" TEXT NOT NULL,
    "submission" JSONB,
    "date" TIMESTAMP(3),

    CONSTRAINT "SubmissionArchive_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningProgress" (
    "id" TEXT NOT NULL,
    "assignment" TEXT NOT NULL,
    "student" TEXT NOT NULL,
    "answers" JSONB,
    "flags" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "strokes" JSONB,
    "started" DOUBLE PRECISION,

    CONSTRAINT "LearningProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Practice" (
    "id" TEXT NOT NULL,
    "student" TEXT,
    "score" DOUBLE PRECISION,
    "total" DOUBLE PRECISION,
    "date" TIMESTAMP(3),
    "station" INTEGER,
    "questionIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "clientId" TEXT,

    CONSTRAINT "Practice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PracticeAttempt" (
    "id" TEXT NOT NULL,
    "student" TEXT,
    "question" TEXT,
    "answer" JSONB,
    "correct" BOOLEAN,
    "attempt" DOUBLE PRECISION,
    "date" TIMESTAMP(3),
    "clientId" TEXT,

    CONSTRAINT "PracticeAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Student_userId_key" ON "Student"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "LearningProgress_assignment_student_key" ON "LearningProgress"("assignment", "student");

