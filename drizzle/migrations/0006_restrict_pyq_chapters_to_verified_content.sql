DROP POLICY IF EXISTS "Students read PYQ chapters" ON public.pyq_chapters;
CREATE POLICY "Students read chapters with verified questions" ON public.pyq_chapters
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.pyq_questions AS q
    WHERE q.chapter_id = pyq_chapters.id
      AND q.verified = true
  )
);