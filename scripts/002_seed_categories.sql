-- Insert default categories
INSERT INTO public.categories (name, slug, description) VALUES
('Moderation', 'moderation', 'Bots for server moderation and security'),
('Entertainment', 'entertainment', 'Fun and entertainment bots'),
('Music', 'music', 'Music streaming and player bots'),
('Utility', 'utility', 'General purpose utility bots'),
('Fun', 'fun', 'Amusing and fun bots'),
('Games', 'games', 'Gaming and interactive bots'),
('Leveling', 'leveling', 'Experience and leveling system bots'),
('Economy', 'economy', 'Virtual economy and currency bots'),
('Logging', 'logging', 'Logging and audit bots'),
('Community', 'community', 'Community engagement bots')
ON CONFLICT (name) DO NOTHING;
