CREATE TABLE IF NOT EXISTS radio_preferences (
  visitor_id text PRIMARY KEY,
  playlist_id text NOT NULL,
  logo_url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS design_likes (
  design_slug text NOT NULL,
  user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT design_likes_pkey PRIMARY KEY (design_slug, user_id)
);

CREATE TABLE IF NOT EXISTS cart_items (
  user_id text NOT NULL,
  product_slug text NOT NULL,
  size text NOT NULL,
  quantity integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cart_items_pkey PRIMARY KEY (user_id, product_slug, size)
);
