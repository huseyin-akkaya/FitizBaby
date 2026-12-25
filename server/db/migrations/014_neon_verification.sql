ALTER TABLE public.users
  DROP CONSTRAINT users_email_verification_source_check,
  ADD CONSTRAINT users_email_verification_source_check
    CHECK (email_verification_source IN ('local', 'resend', 'neon'));
