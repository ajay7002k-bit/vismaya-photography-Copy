CREATE TABLE IF NOT EXISTS site_content (id INTEGER PRIMARY KEY CHECK (id = 1), value TEXT NOT NULL);
INSERT OR IGNORE INTO site_content (id, value) VALUES (1, '{"heroTitle":"Life happens in moments. We make them last.","aboutHeading":"Not just pictures. Pieces of your life.","aboutCopy":"We believe the best photographs don’t ask you to perform. They let you be — fully, freely, and wonderfully yourself.","aboutDetail":"Vismaya Photography is about the in-between glances, the happy chaos, the quiet details and the people who make every day worth remembering. We document your story with intention, warmth and an editorial eye.","servicesHeading":"Made for your kind of story.","servicesIntro":"Five ways to hold on to the people, places and feelings you never want to forget.","contactHeading":"Let’s make something meaningful.","contactIntro":"Tell us what you’re celebrating. We’d love to hear all about it.","heroIntro":"Honest frames. Beautifully imperfect stories. Photography that feels like being there all over again.","service_wedding":"The grand celebrations, the quiet glances, the happy tears and the beautiful in-between. We capture your wedding with a thoughtful mix of candid storytelling and timeless portraits — preserving how it all felt, not just how it looked.","service_prewedding":"Your story, away from the schedule. We create relaxed, personal sessions shaped around your chemistry, favourite places and little quirks — with natural direction and room for real moments to happen.","service_films":"Some memories deserve to move. From the sound of a loved one’s voice to the energy on the dance floor, our films bring together motion, music and meaningful details to tell your story with feeling.","service_events":"Every gathering has its own pulse. We document birthdays, engagements, family celebrations and special occasions with an eye for atmosphere, connection and the spontaneous moments that make the day yours.","service_portraits":"Unforced, expressive and completely you. From individual portraits to family and lifestyle sessions, we create photographs that celebrate personality, everyday beauty and the connections that shape your life.","whatsapp":"","instagram":"vismayaphotography","email":"hello@vismayaphotography.com"}');

CREATE TABLE IF NOT EXISTS gallery_media (
  id TEXT PRIMARY KEY,
  object_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  alt TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'wedding',
  content_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
