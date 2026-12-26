-- סדנת בנות סמינר (1.2027): חברה מביאה חברה.
-- שגרירה = הרשמה עם ambassador_code (הקוד שהיא מפיצה). חברה שנרשמת דרכה מקבלת referral_code = הקוד.
-- amount_paid = כמה השגרירה שילמה בפועל אחרי ההנחה (כדי לחשב החזר אם הגיעו חברות אחרי התשלום).
alter table rabanim_registrations add column if not exists ambassador_code text;
alter table rabanim_registrations add column if not exists amount_paid integer;
create unique index if not exists rabanim_registrations_ambassador_code_idx
  on rabanim_registrations(ambassador_code) where ambassador_code is not null;
