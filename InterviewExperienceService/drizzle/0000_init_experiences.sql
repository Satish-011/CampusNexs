CREATE TABLE "experiences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"author_name" varchar(100) NOT NULL,
	"batch" varchar(9) NOT NULL,
	"branch" text,
	"company_name" text NOT NULL,
	"role" text NOT NULL,
	"interview_type" text NOT NULL,
	"job_type" text NOT NULL,
	"difficulty" text NOT NULL,
	"preparation_tips" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rounds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"experience_id" uuid NOT NULL,
	"round_number" integer NOT NULL,
	"round_name" text NOT NULL,
	"description" text NOT NULL,
	"questions" text[] DEFAULT '{}' NOT NULL,
	CONSTRAINT "rounds_experience_id_round_number_unique" UNIQUE("experience_id","round_number"),
	CONSTRAINT "positive_round" CHECK ("rounds"."round_number" > 0)
);
--> statement-breakpoint
ALTER TABLE "rounds" ADD CONSTRAINT "rounds_experience_id_experiences_id_fk" FOREIGN KEY ("experience_id") REFERENCES "public"."experiences"("id") ON DELETE cascade ON UPDATE no action;