alter table public.emq_attempts add constraint emq_attempts_score_bounds
  check (total >= 0 and total <= 20 and score >= 0 and score <= total
         and jsonb_typeof(keys) = 'array' and jsonb_typeof(picks) = 'array'
         and jsonb_array_length(keys) = total and jsonb_array_length(picks) <= total) not valid;