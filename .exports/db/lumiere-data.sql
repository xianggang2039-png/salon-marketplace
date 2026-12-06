--
-- PostgreSQL database dump
--

\restrict MI8ah3VlmdKlpMODgazgQnh6Z84A2qL5SEOfftmribsk5UlaOKcdgZur4eK0kQv

-- Dumped from database version 15.19 (Debian 15.19-0+deb12u1)
-- Dumped by pg_dump version 15.19 (Debian 15.19-0+deb12u1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: attendance; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.attendance (
    id integer NOT NULL,
    user_id integer NOT NULL,
    clock_in timestamp without time zone DEFAULT now() NOT NULL,
    clock_out timestamp without time zone,
    auto boolean DEFAULT false NOT NULL
);


--
-- Name: attendance_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.attendance_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: attendance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.attendance_id_seq OWNED BY public.attendance.id;


--
-- Name: banners; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.banners (
    id integer NOT NULL,
    image text NOT NULL,
    title_en text NOT NULL,
    title_zh text NOT NULL,
    sub_en text DEFAULT ''::text NOT NULL,
    sub_zh text DEFAULT ''::text NOT NULL,
    link text DEFAULT '/book'::text NOT NULL,
    sort integer DEFAULT 0 NOT NULL,
    active boolean DEFAULT true NOT NULL
);


--
-- Name: banners_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.banners_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: banners_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.banners_id_seq OWNED BY public.banners.id;


--
-- Name: booking_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.booking_items (
    id integer NOT NULL,
    booking_id integer NOT NULL,
    service_id integer NOT NULL,
    name text NOT NULL,
    name_zh text DEFAULT ''::text NOT NULL,
    price double precision NOT NULL,
    duration integer NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    started_at timestamp without time zone,
    completed_at timestamp without time zone
);


--
-- Name: booking_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.booking_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: booking_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.booking_items_id_seq OWNED BY public.booking_items.id;


--
-- Name: bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bookings (
    id integer NOT NULL,
    code text NOT NULL,
    customer_id integer NOT NULL,
    partner_id integer NOT NULL,
    staff_id integer,
    type text DEFAULT 'store'::text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    date text NOT NULL,
    "time" text NOT NULL,
    address text DEFAULT ''::text NOT NULL,
    area text DEFAULT ''::text NOT NULL,
    notes text DEFAULT ''::text NOT NULL,
    subtotal double precision DEFAULT 0 NOT NULL,
    home_fee double precision DEFAULT 0 NOT NULL,
    discount double precision DEFAULT 0 NOT NULL,
    card_paid double precision DEFAULT 0 NOT NULL,
    vat double precision DEFAULT 0 NOT NULL,
    total double precision DEFAULT 0 NOT NULL,
    payment_method text DEFAULT 'cash'::text NOT NULL,
    paid boolean DEFAULT false NOT NULL,
    cash_collected double precision DEFAULT 0 NOT NULL,
    coupon_code text DEFAULT ''::text NOT NULL,
    card_id integer,
    commission_rate double precision DEFAULT 0 NOT NULL,
    platform_fee double precision DEFAULT 0 NOT NULL,
    partner_net double precision DEFAULT 0 NOT NULL,
    staff_commission double precision DEFAULT 0 NOT NULL,
    settled boolean DEFAULT false NOT NULL,
    rating integer,
    review text DEFAULT ''::text NOT NULL,
    departed_at timestamp without time zone,
    arrived_at timestamp without time zone,
    started_at timestamp without time zone,
    completed_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: bookings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.bookings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bookings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bookings_id_seq OWNED BY public.bookings.id;


--
-- Name: card_tx; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.card_tx (
    id integer NOT NULL,
    card_id integer NOT NULL,
    type text NOT NULL,
    amount double precision DEFAULT 0 NOT NULL,
    sessions integer DEFAULT 0 NOT NULL,
    note text DEFAULT ''::text NOT NULL,
    operator_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: card_tx_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.card_tx_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: card_tx_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.card_tx_id_seq OWNED BY public.card_tx.id;


--
-- Name: coupons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coupons (
    id integer NOT NULL,
    code text NOT NULL,
    user_id integer,
    title text NOT NULL,
    type text DEFAULT 'percent'::text NOT NULL,
    value double precision NOT NULL,
    min_spend double precision DEFAULT 0 NOT NULL,
    expires_at text DEFAULT ''::text NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    reusable boolean DEFAULT false NOT NULL,
    used_at timestamp without time zone,
    used_by integer,
    booking_code text DEFAULT ''::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: coupons_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.coupons_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: coupons_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.coupons_id_seq OWNED BY public.coupons.id;


--
-- Name: inventory_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventory_items (
    id integer NOT NULL,
    warehouse_id integer NOT NULL,
    sku text NOT NULL,
    name text NOT NULL,
    category text DEFAULT 'General'::text NOT NULL,
    unit text DEFAULT 'pcs'::text NOT NULL,
    stock double precision DEFAULT 0 NOT NULL,
    min_stock double precision DEFAULT 5 NOT NULL,
    cost double precision DEFAULT 0 NOT NULL,
    image text DEFAULT ''::text NOT NULL
);


--
-- Name: inventory_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inventory_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inventory_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inventory_items_id_seq OWNED BY public.inventory_items.id;


--
-- Name: member_cards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.member_cards (
    id integer NOT NULL,
    code text NOT NULL,
    user_id integer NOT NULL,
    name text NOT NULL,
    type text DEFAULT 'value'::text NOT NULL,
    balance double precision DEFAULT 0 NOT NULL,
    sessions integer DEFAULT 0 NOT NULL,
    service_id integer,
    expires_at text DEFAULT ''::text NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: member_cards_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.member_cards_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: member_cards_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.member_cards_id_seq OWNED BY public.member_cards.id;


--
-- Name: messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.messages (
    id integer NOT NULL,
    sender_id integer NOT NULL,
    recipient_id integer NOT NULL,
    body text NOT NULL,
    read_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.messages_id_seq OWNED BY public.messages.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    user_id integer NOT NULL,
    title text NOT NULL,
    body text DEFAULT ''::text NOT NULL,
    link text DEFAULT ''::text NOT NULL,
    read_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: partners; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.partners (
    id integer NOT NULL,
    name text NOT NULL,
    type text DEFAULT 'salon'::text NOT NULL,
    owner_id integer,
    description text DEFAULT ''::text NOT NULL,
    address text DEFAULT ''::text NOT NULL,
    area text DEFAULT ''::text NOT NULL,
    phone text DEFAULT ''::text NOT NULL,
    image text DEFAULT ''::text NOT NULL,
    commission_rate double precision DEFAULT 20 NOT NULL,
    offers_home boolean DEFAULT true NOT NULL,
    offers_store boolean DEFAULT true NOT NULL,
    open_time text DEFAULT '10:00'::text NOT NULL,
    close_time text DEFAULT '22:00'::text NOT NULL,
    online boolean DEFAULT true NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    rating double precision DEFAULT 4.8 NOT NULL,
    trade_license text DEFAULT ''::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: partners_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.partners_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: partners_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.partners_id_seq OWNED BY public.partners.id;


--
-- Name: push_subs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.push_subs (
    id integer NOT NULL,
    user_id integer NOT NULL,
    endpoint text NOT NULL,
    p256dh text NOT NULL,
    auth text NOT NULL
);


--
-- Name: push_subs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.push_subs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: push_subs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.push_subs_id_seq OWNED BY public.push_subs.id;


--
-- Name: radio_groups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.radio_groups (
    id integer NOT NULL,
    partner_id integer NOT NULL,
    name text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    created_by integer NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: radio_groups_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.radio_groups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: radio_groups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.radio_groups_id_seq OWNED BY public.radio_groups.id;


--
-- Name: radio_members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.radio_members (
    id integer NOT NULL,
    group_id integer NOT NULL,
    user_id integer NOT NULL,
    added_by integer NOT NULL,
    added_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: radio_members_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.radio_members_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: radio_members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.radio_members_id_seq OWNED BY public.radio_members.id;


--
-- Name: radio_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.radio_messages (
    id integer NOT NULL,
    sender_id integer NOT NULL,
    recipient_id integer,
    kind text DEFAULT 'audio'::text NOT NULL,
    audio text DEFAULT ''::text NOT NULL,
    body text DEFAULT ''::text NOT NULL,
    duration integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    group_id integer NOT NULL
);


--
-- Name: radio_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.radio_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: radio_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.radio_messages_id_seq OWNED BY public.radio_messages.id;


--
-- Name: services; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.services (
    id integer NOT NULL,
    category text NOT NULL,
    name_en text NOT NULL,
    name_zh text NOT NULL,
    desc_en text DEFAULT ''::text NOT NULL,
    desc_zh text DEFAULT ''::text NOT NULL,
    price double precision NOT NULL,
    duration integer DEFAULT 60 NOT NULL,
    image text DEFAULT ''::text NOT NULL,
    home boolean DEFAULT true NOT NULL,
    popular boolean DEFAULT false NOT NULL,
    active boolean DEFAULT true NOT NULL,
    sort integer DEFAULT 0 NOT NULL
);


--
-- Name: services_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.services_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: services_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.services_id_seq OWNED BY public.services.id;


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    id text NOT NULL,
    user_id integer NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.settings (
    key text NOT NULL,
    value text NOT NULL
);


--
-- Name: stock_movements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_movements (
    id integer NOT NULL,
    item_id integer NOT NULL,
    type text NOT NULL,
    qty double precision NOT NULL,
    note text DEFAULT ''::text NOT NULL,
    user_id integer,
    booking_code text DEFAULT ''::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    method text DEFAULT 'manual'::text NOT NULL,
    evidence text DEFAULT ''::text NOT NULL
);


--
-- Name: stock_movements_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stock_movements_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stock_movements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stock_movements_id_seq OWNED BY public.stock_movements.id;


--
-- Name: stock_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_requests (
    id integer NOT NULL,
    item_id integer NOT NULL,
    user_id integer NOT NULL,
    qty double precision NOT NULL,
    note text DEFAULT ''::text NOT NULL,
    booking_code text DEFAULT ''::text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    reviewed_by integer,
    reviewed_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: stock_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stock_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stock_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stock_requests_id_seq OWNED BY public.stock_requests.id;


--
-- Name: translations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.translations (
    id text NOT NULL,
    lang text NOT NULL,
    src text NOT NULL,
    dst text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text DEFAULT ''::text NOT NULL,
    password_hash text NOT NULL,
    role text DEFAULT 'customer'::text NOT NULL,
    avatar text DEFAULT ''::text NOT NULL,
    title text DEFAULT ''::text NOT NULL,
    bio text DEFAULT ''::text NOT NULL,
    skills text DEFAULT ''::text NOT NULL,
    partner_id integer,
    address text DEFAULT ''::text NOT NULL,
    area text DEFAULT ''::text NOT NULL,
    commission_rate double precision,
    work_start text DEFAULT '10:00'::text NOT NULL,
    work_end text DEFAULT '22:00'::text NOT NULL,
    auto_shift boolean DEFAULT false NOT NULL,
    on_duty boolean DEFAULT false NOT NULL,
    rating double precision DEFAULT 4.9 NOT NULL,
    points integer DEFAULT 0 NOT NULL,
    tier text DEFAULT 'Silver'::text NOT NULL,
    birthday text DEFAULT ''::text NOT NULL,
    notes text DEFAULT ''::text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    photos text DEFAULT '[]'::text NOT NULL,
    show_on_home boolean DEFAULT true NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: voice_calls; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.voice_calls (
    id text NOT NULL,
    caller_id integer NOT NULL,
    callee_id integer NOT NULL,
    status text DEFAULT 'ringing'::text NOT NULL,
    offer text DEFAULT ''::text NOT NULL,
    answer text DEFAULT ''::text NOT NULL,
    caller_ice text DEFAULT '[]'::text NOT NULL,
    callee_ice text DEFAULT '[]'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    answered_at timestamp without time zone,
    ended_at timestamp without time zone
);


--
-- Name: warehouses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.warehouses (
    id integer NOT NULL,
    name text NOT NULL,
    partner_id integer,
    location text DEFAULT ''::text NOT NULL
);


--
-- Name: warehouses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.warehouses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: warehouses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.warehouses_id_seq OWNED BY public.warehouses.id;


--
-- Name: attendance id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendance ALTER COLUMN id SET DEFAULT nextval('public.attendance_id_seq'::regclass);


--
-- Name: banners id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banners ALTER COLUMN id SET DEFAULT nextval('public.banners_id_seq'::regclass);


--
-- Name: booking_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.booking_items ALTER COLUMN id SET DEFAULT nextval('public.booking_items_id_seq'::regclass);


--
-- Name: bookings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings ALTER COLUMN id SET DEFAULT nextval('public.bookings_id_seq'::regclass);


--
-- Name: card_tx id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.card_tx ALTER COLUMN id SET DEFAULT nextval('public.card_tx_id_seq'::regclass);


--
-- Name: coupons id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons ALTER COLUMN id SET DEFAULT nextval('public.coupons_id_seq'::regclass);


--
-- Name: inventory_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_items ALTER COLUMN id SET DEFAULT nextval('public.inventory_items_id_seq'::regclass);


--
-- Name: member_cards id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member_cards ALTER COLUMN id SET DEFAULT nextval('public.member_cards_id_seq'::regclass);


--
-- Name: messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages ALTER COLUMN id SET DEFAULT nextval('public.messages_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: partners id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partners ALTER COLUMN id SET DEFAULT nextval('public.partners_id_seq'::regclass);


--
-- Name: push_subs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.push_subs ALTER COLUMN id SET DEFAULT nextval('public.push_subs_id_seq'::regclass);


--
-- Name: radio_groups id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.radio_groups ALTER COLUMN id SET DEFAULT nextval('public.radio_groups_id_seq'::regclass);


--
-- Name: radio_members id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.radio_members ALTER COLUMN id SET DEFAULT nextval('public.radio_members_id_seq'::regclass);


--
-- Name: radio_messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.radio_messages ALTER COLUMN id SET DEFAULT nextval('public.radio_messages_id_seq'::regclass);


--
-- Name: services id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services ALTER COLUMN id SET DEFAULT nextval('public.services_id_seq'::regclass);


--
-- Name: stock_movements id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements ALTER COLUMN id SET DEFAULT nextval('public.stock_movements_id_seq'::regclass);


--
-- Name: stock_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_requests ALTER COLUMN id SET DEFAULT nextval('public.stock_requests_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: warehouses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouses ALTER COLUMN id SET DEFAULT nextval('public.warehouses_id_seq'::regclass);


--
-- Data for Name: attendance; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (1, 6, '2026-11-29 06:00:00', '2026-11-29 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (2, 6, '2026-11-30 06:00:00', '2026-11-30 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (3, 6, '2026-12-01 06:00:00', '2026-12-01 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (4, 6, '2026-12-02 06:00:00', '2026-12-02 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (5, 6, '2026-12-03 06:00:00', '2026-12-03 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (6, 6, '2026-12-04 06:00:00', '2026-12-04 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (7, 7, '2026-11-29 06:00:00', '2026-11-29 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (8, 7, '2026-11-30 06:00:00', '2026-11-30 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (9, 7, '2026-12-01 06:00:00', '2026-12-01 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (10, 7, '2026-12-02 06:00:00', '2026-12-02 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (11, 7, '2026-12-03 06:00:00', '2026-12-03 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (12, 7, '2026-12-04 06:00:00', '2026-12-04 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (13, 8, '2026-11-29 06:00:00', '2026-11-29 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (14, 8, '2026-11-30 06:00:00', '2026-11-30 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (15, 8, '2026-12-01 06:00:00', '2026-12-01 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (16, 8, '2026-12-02 06:00:00', '2026-12-02 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (17, 8, '2026-12-03 06:00:00', '2026-12-03 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (18, 8, '2026-12-04 06:00:00', '2026-12-04 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (19, 9, '2026-11-29 06:00:00', '2026-11-29 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (20, 9, '2026-11-30 06:00:00', '2026-11-30 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (21, 9, '2026-12-01 06:00:00', '2026-12-01 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (22, 9, '2026-12-02 06:00:00', '2026-12-02 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (23, 9, '2026-12-03 06:00:00', '2026-12-03 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (24, 9, '2026-12-04 06:00:00', '2026-12-04 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (25, 10, '2026-11-29 06:00:00', '2026-11-29 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (26, 10, '2026-11-30 06:00:00', '2026-11-30 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (27, 10, '2026-12-01 06:00:00', '2026-12-01 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (28, 10, '2026-12-02 06:00:00', '2026-12-02 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (29, 10, '2026-12-03 06:00:00', '2026-12-03 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (30, 10, '2026-12-04 06:00:00', '2026-12-04 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (31, 11, '2026-11-29 06:00:00', '2026-11-29 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (32, 11, '2026-11-30 06:00:00', '2026-11-30 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (33, 11, '2026-12-01 06:00:00', '2026-12-01 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (34, 11, '2026-12-02 06:00:00', '2026-12-02 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (35, 11, '2026-12-03 06:00:00', '2026-12-03 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (36, 11, '2026-12-04 06:00:00', '2026-12-04 15:00:00', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (38, 7, '2026-12-05 12:48:27.855', NULL, false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (37, 6, '2026-12-05 11:48:27.855', '2026-12-05 14:50:51.765', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (39, 6, '2026-12-05 14:50:51.780218', '2026-12-05 16:52:09.902', false);
INSERT INTO public.attendance (id, user_id, clock_in, clock_out, auto) VALUES (40, 6, '2026-12-05 16:52:11.303931', NULL, false);


--
-- Data for Name: banners; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.banners (id, image, title_en, title_zh, sub_en, sub_zh, link, sort, active) VALUES (3, '/images/home-service.jpg', 'Luxury Beauty, Delivered Home', '奢华美容 · 上门服务', 'Certified therapists at your door across 20+ Dubai communities.', '认证美容师上门，覆盖迪拜 20+ 社区。', '/book?type=home', 3, true);
INSERT INTO public.banners (id, image, title_en, title_zh, sub_en, sub_zh, link, sort, active) VALUES (4, 'https://images.pexels.com/photos/37710473/pexels-photo-37710473.jpeg?auto=compress&cs=tinysrgb&w=1920', 'The Bridal Atelier', '新娘造型工作室', 'Makeup, hair & henna by Dubai''s most sought-after bridal artists.', '迪拜顶尖新娘化妆、发型与海娜艺术家。', '/services?cat=packages', 4, true);
INSERT INTO public.banners (id, image, title_en, title_zh, sub_en, sub_zh, link, sort, active) VALUES (1, '/images/hero-dubai.jpg', 'Dubai''s Most Coveted Ladies Salon', '迪拜备受追捧的女士沙龙', 'Hair, nails, lashes & skin — in our salons or the comfort of your villa.', '美发、美甲、睫毛与皮肤护理 —— 门店或您的家中尽享。', '/book', 1, true);
INSERT INTO public.banners (id, image, title_en, title_zh, sub_en, sub_zh, link, sort, active) VALUES (2, 'https://images.pexels.com/photos/3993467/pexels-photo-3993467.jpeg?auto=compress&cs=tinysrgb&w=1920', 'Keratin & Hair Botox Rituals', '角蛋白 & 头发肉毒素护理', 'Silk-smooth, frizz-free hair for up to 5 months — from AED 150.', '顺滑无毛躁长达5个月 —— AED 150 起。', '/services?cat=treatments', 2, true);
INSERT INTO public.banners (id, image, title_en, title_zh, sub_en, sub_zh, link, sort, active) VALUES (5, 'https://images.pexels.com/photos/3997384/pexels-photo-3997384.jpeg?auto=compress&cs=tinysrgb&w=1920', 'Russian Manicure & BIAB', '俄式美甲 & BIAB', 'Flawless cuticle work that lasts 4 weeks — from AED 80.', '完美死皮处理，持久4周 —— AED 80 起。', '/services?cat=nails', 5, true);


--
-- Data for Name: booking_items; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (81, 60, 1, 'Wash & Blow Dry — Short', '洗发 + 吹造型（短发）', 40, 45, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (1, 1, 82, 'Deep Tissue Massage (60 min)', '深层组织按摩（60分钟）', 120, 60, 'done', '2026-12-05 11:00:00', '2026-12-05 11:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (2, 2, 77, 'Profhilo Skin Booster', 'Profhilo 双效透明质酸', 899, 45, 'done', '2026-12-05 12:00:00', '2026-12-05 12:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (3, 2, 65, 'HydraFacial Signature', 'HydraFacial 水光标准版', 100, 60, 'done', '2026-12-05 12:00:00', '2026-12-05 12:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (4, 3, 28, 'Moroccanoil Hair Spa', '摩洛哥油头发 SPA', 50, 60, 'done', '2026-12-05 07:00:00', '2026-12-05 07:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (5, 3, 4, 'Fringe / Bangs Trim', '刘海修剪', 15, 15, 'done', '2026-12-05 07:00:00', '2026-12-05 07:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (6, 4, 43, 'Gel Mani-Pedi Combo', '凝胶手足套餐', 99, 120, 'done', '2026-12-05 09:00:00', '2026-12-05 09:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (7, 5, 27, 'Kérastase Fusio-Dose Ritual', '卡诗定制护理', 50, 45, 'done', '2026-12-04 08:00:00', '2026-12-04 08:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (8, 6, 33, 'BIAB Builder Gel', 'BIAB 建构凝胶', 80, 90, 'done', '2026-12-04 10:00:00', '2026-12-04 10:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (9, 7, 81, 'Swedish Massage (60 min)', '瑞典按摩（60分钟）', 100, 60, 'done', '2026-12-04 10:00:00', '2026-12-04 10:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (10, 8, 33, 'BIAB Builder Gel', 'BIAB 建构凝胶', 80, 90, 'done', '2026-12-03 14:00:00', '2026-12-03 14:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (11, 8, 42, 'Medical Pedicure', '医学修脚', 80, 75, 'done', '2026-12-03 14:00:00', '2026-12-03 14:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (12, 9, 97, 'Strip Lashes Add-on', '假睫毛加购', 15, 10, 'done', '2026-12-03 13:00:00', '2026-12-03 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (13, 10, 8, 'Tape-in Hair Extensions (Full Set)', '胶带接发（全套）', 300, 180, 'done', '2026-12-03 14:00:00', '2026-12-03 14:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (14, 11, 36, 'Nail Art (Full Set)', '美甲彩绘（全套）', 20, 30, 'done', '2026-12-02 12:00:00', '2026-12-02 12:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (15, 12, 30, 'Classic Manicure', '经典修手', 40, 40, 'done', '2026-12-02 14:00:00', '2026-12-02 14:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (16, 13, 9, 'Root Touch-Up', '补染发根', 60, 90, 'done', '2026-12-02 08:00:00', '2026-12-02 08:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (17, 14, 19, 'Keratin Treatment — Long Hair', '角蛋白直发护理（长发）', 220, 210, 'done', '2026-12-02 10:00:00', '2026-12-02 10:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (18, 15, 86, 'Prenatal Massage', '孕妇按摩', 120, 60, 'done', '2026-12-01 12:00:00', '2026-12-01 12:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (19, 16, 2, 'Wash & Blow Dry — Long', '洗发 + 吹造型（长发）', 50, 60, 'done', '2026-12-01 12:00:00', '2026-12-01 12:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (20, 17, 7, 'Girls'' Haircut (Under 12)', '女童剪发（12岁以下）', 20, 30, 'done', '2026-12-01 10:00:00', '2026-12-01 10:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (21, 18, 39, 'Classic Pedicure', '经典修脚', 40, 50, 'done', '2026-11-30 15:00:00', '2026-11-30 15:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (22, 19, 55, 'Upper Lip Threading', '唇毛线面', 5, 10, 'done', '2026-11-30 13:00:00', '2026-11-30 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (23, 19, 82, 'Deep Tissue Massage (60 min)', '深层组织按摩（60分钟）', 120, 60, 'done', '2026-11-30 13:00:00', '2026-11-30 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (24, 20, 2, 'Wash & Blow Dry — Long', '洗发 + 吹造型（长发）', 50, 60, 'done', '2026-11-30 12:00:00', '2026-11-30 12:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (25, 21, 6, 'Evening Updo & Hairstyling', '晚宴盘发造型', 60, 75, 'done', '2026-11-29 06:00:00', '2026-11-29 06:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (26, 22, 76, 'Lip Filler (1 ml)', '玻尿酸丰唇（1ml）', 699, 45, 'done', '2026-11-29 09:00:00', '2026-11-29 09:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (27, 23, 89, 'Classic Moroccan Bath', '经典摩洛哥浴', 80, 60, 'done', '2026-11-29 10:00:00', '2026-11-29 10:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (28, 24, 2, 'Wash & Blow Dry — Long', '洗发 + 吹造型（长发）', 50, 60, 'done', '2026-11-29 07:00:00', '2026-11-29 07:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (29, 24, 14, 'Toner & Gloss', '调色光泽护理', 40, 45, 'done', '2026-11-29 07:00:00', '2026-11-29 07:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (30, 25, 4, 'Fringe / Bangs Trim', '刘海修剪', 15, 15, 'done', '2026-11-28 08:00:00', '2026-11-28 08:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (31, 25, 25, 'Olaplex Bond Repair', 'Olaplex 结构修复', 50, 45, 'done', '2026-11-28 08:00:00', '2026-11-28 08:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (32, 26, 58, 'Half Legs Waxing', '半腿蜜蜡', 30, 30, 'done', '2026-11-28 15:00:00', '2026-11-28 15:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (33, 26, 89, 'Classic Moroccan Bath', '经典摩洛哥浴', 80, 60, 'done', '2026-11-28 15:00:00', '2026-11-28 15:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (34, 27, 40, 'Gel Pedicure', '凝胶修脚', 70, 70, 'done', '2026-11-28 09:00:00', '2026-11-28 09:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (35, 28, 59, 'Full Arms Waxing', '全臂蜜蜡', 40, 30, 'done', '2026-11-27 13:00:00', '2026-11-27 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (36, 28, 49, 'Lash Lift & Tint', '睫毛翘睫 + 染色', 50, 60, 'done', '2026-11-27 13:00:00', '2026-11-27 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (37, 29, 10, 'Full Hair Colour — Medium', '全头染色（中长发）', 100, 120, 'done', '2026-11-27 13:00:00', '2026-11-27 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (38, 30, 5, 'Hollywood Waves & Curls', '好莱坞大波浪', 40, 60, 'done', '2026-11-27 15:00:00', '2026-11-27 15:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (39, 31, 38, 'French Tips Add-on', '法式边加购', 15, 15, 'done', '2026-11-26 09:00:00', '2026-11-26 09:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (40, 32, 1, 'Wash & Blow Dry — Short', '洗发 + 吹造型（短发）', 40, 45, 'done', '2026-11-26 09:00:00', '2026-11-26 09:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (41, 33, 11, 'Balayage', '手刷挑染 Balayage', 200, 210, 'done', '2026-11-26 10:00:00', '2026-11-26 10:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (42, 34, 3, 'Women''s Haircut & Blow Dry', '女士剪发 + 吹造型', 40, 75, 'done', '2026-11-25 15:00:00', '2026-11-25 15:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (43, 35, 63, 'Sugaring — Full Legs', '糖蜡全腿', 50, 50, 'done', '2026-11-25 06:00:00', '2026-11-25 06:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (44, 35, 58, 'Half Legs Waxing', '半腿蜜蜡', 30, 30, 'done', '2026-11-25 06:00:00', '2026-11-25 06:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (45, 36, 96, 'Bridesmaid / Guest Glam', '伴娘 / 宾客妆', 100, 90, 'done', '2026-11-25 13:00:00', '2026-11-25 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (46, 36, 100, 'Henna — Feet', '足部海娜', 30, 30, 'done', '2026-11-25 13:00:00', '2026-11-25 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (47, 37, 92, 'Soft Glam / Day Makeup', '日常柔光妆', 50, 60, 'done', '2026-11-25 11:00:00', '2026-11-25 11:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (48, 38, 5, 'Hollywood Waves & Curls', '好莱坞大波浪', 40, 60, 'done', '2026-11-24 09:00:00', '2026-11-24 09:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (49, 39, 81, 'Swedish Massage (60 min)', '瑞典按摩（60分钟）', 100, 60, 'done', '2026-11-24 10:00:00', '2026-11-24 10:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (50, 39, 85, 'Lymphatic Drainage Massage', '淋巴排毒按摩', 120, 60, 'done', '2026-11-24 10:00:00', '2026-11-24 10:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (51, 40, 63, 'Sugaring — Full Legs', '糖蜡全腿', 50, 50, 'done', '2026-11-24 08:00:00', '2026-11-24 08:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (52, 40, 56, 'Full Face Threading', '全脸线面', 30, 30, 'done', '2026-11-24 08:00:00', '2026-11-24 08:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (53, 41, 36, 'Nail Art (Full Set)', '美甲彩绘（全套）', 20, 30, 'done', '2026-11-23 06:00:00', '2026-11-23 06:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (54, 41, 30, 'Classic Manicure', '经典修手', 40, 40, 'done', '2026-11-23 06:00:00', '2026-11-23 06:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (55, 42, 63, 'Sugaring — Full Legs', '糖蜡全腿', 50, 50, 'done', '2026-11-23 10:00:00', '2026-11-23 10:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (56, 43, 28, 'Moroccanoil Hair Spa', '摩洛哥油头发 SPA', 50, 60, 'done', '2026-11-23 15:00:00', '2026-11-23 15:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (57, 44, 4, 'Fringe / Bangs Trim', '刘海修剪', 15, 15, 'done', '2026-11-22 12:00:00', '2026-11-22 12:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (58, 44, 21, 'Hair Botox — Long Hair', '头发肉毒素修复（长发）', 250, 150, 'done', '2026-11-22 12:00:00', '2026-11-22 12:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (59, 45, 4, 'Fringe / Bangs Trim', '刘海修剪', 15, 15, 'done', '2026-11-22 08:00:00', '2026-11-22 08:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (60, 46, 51, 'Henna Brows', '海娜染眉', 30, 45, 'done', '2026-11-22 13:00:00', '2026-11-22 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (61, 46, 45, 'Hybrid Lash Extensions', '混合睫毛嫁接', 75, 135, 'done', '2026-11-22 13:00:00', '2026-11-22 13:00:00');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (66, 50, 11, 'Balayage', '手刷挑染 Balayage', 200, 210, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (67, 51, 46, 'Volume Lash Extensions', '浓密睫毛嫁接', 100, 150, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (68, 52, 57, 'Full Legs Waxing', '全腿蜜蜡', 40, 45, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (69, 52, 60, 'Underarms Waxing', '腋下蜜蜡', 15, 15, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (71, 53, 40, 'Gel Pedicure', '凝胶修脚', 70, 70, 'done', '2026-12-05 14:50:51.584', '2026-12-05 14:50:51.616');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (70, 53, 31, 'Gel Manicure', '凝胶美甲', 60, 60, 'done', '2026-12-05 14:50:51.524', '2026-12-05 14:50:51.616');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (73, 55, 1, 'Wash & Blow Dry — Short', '洗发 + 吹造型（短发）', 40, 45, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (74, 55, 3, 'Women''s Haircut & Blow Dry', '女士剪发 + 吹造型', 40, 75, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (75, 56, 11, 'Balayage', '手刷挑染 Balayage', 200, 210, 'done', '2026-12-05 15:51:06.744', '2026-12-05 15:51:06.813');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (76, 57, 2, 'Wash & Blow Dry — Long', '洗发 + 吹造型（长发）', 50, 60, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (77, 57, 3, 'Women''s Haircut & Blow Dry', '女士剪发 + 吹造型', 40, 75, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (65, 49, 18, 'Keratin Treatment — Medium Hair', '角蛋白直发护理（中长发）', 180, 180, 'done', '2026-12-05 16:52:17.367', '2026-12-05 16:52:26.803');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (85, 63, 3, 'Women''s Haircut & Blow Dry', '女士剪发 + 吹造型', 40, 75, 'pending', NULL, NULL);
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (64, 48, 43, 'Gel Mani-Pedi Combo', '凝胶手足套餐', 99, 120, 'done', '2026-12-05 20:07:53.341', '2026-12-05 20:07:54.178');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (72, 54, 3, 'Women''s Haircut & Blow Dry', '女士剪发 + 吹造型', 40, 75, 'done', '2026-12-05 20:07:54.926', '2026-12-05 20:07:55.676');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (62, 47, 20, 'Hair Botox — Short Hair', '头发肉毒素修复（短发）', 200, 120, 'done', '2026-12-05 16:52:20.602', '2026-12-05 20:07:56.979');
INSERT INTO public.booking_items (id, booking_id, service_id, name, name_zh, price, duration, status, started_at, completed_at) VALUES (63, 47, 25, 'Olaplex Bond Repair', 'Olaplex 结构修复', 50, 45, 'done', '2026-12-05 16:52:23.401', '2026-12-05 20:07:56.979');


--
-- Data for Name: bookings; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (53, 'LMJ5CQH9N', 15, 1, 6, 'home', 'completed', '2026-12-06', '14:00', 'Marina Gate 2', 'Dubai Marina', '', 130, 50, 50, 0, 6.5, 136.5, 'cash', true, 136.5, 'SW-50OFF', NULL, 100, 130, 0, 45.5, false, NULL, '', '2026-12-05 14:50:51.492', '2026-12-05 14:50:51.508', '2026-12-05 14:50:51.524', '2026-12-05 14:50:51.616', '2026-12-05 14:50:51.450545');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (54, 'LML9KIBFD', 15, 1, 6, 'store', 'in_progress', '2026-12-05', '21:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 40, 0, 0, 0, 2, 42, 'card', true, 0, '', NULL, 100, 0, 0, 0, false, NULL, '', NULL, NULL, '2026-12-05 20:07:54.928', NULL, '2026-12-05 15:50:07.381093');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (29, 'LM25YK', 19, 2, 11, 'store', 'completed', '2026-11-27', '17:00', 'Marina Walk, Shop 12, Dubai Marina', 'Dubai Marina', '', 100, 0, 0, 0, 5, 105, 'salon', true, 0, '', NULL, 20, 20, 80, 30, true, 5, '', NULL, NULL, '2026-11-27 13:00:00', '2026-11-27 15:00:00', '2026-11-25 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (4, 'LM258V', 17, 1, 7, 'store', 'completed', '2026-12-05', '13:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 99, 0, 0, 0, 4.95, 103.95, 'card', true, 0, '', NULL, 100, 99, 0, 29.7, false, 5, '', NULL, NULL, '2026-12-05 09:00:00', '2026-12-05 11:00:00', '2026-12-03 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (34, 'LM263P', 18, 1, 6, 'store', 'completed', '2026-11-25', '19:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 40, 0, 0, 0, 2, 42, 'wallet', true, 0, '', NULL, 100, 40, 0, 14, true, NULL, '', NULL, NULL, '2026-11-25 15:00:00', '2026-11-25 16:15:00', '2026-11-23 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (51, 'LMJ29XO7B', 18, 4, 4, 'home', 'confirmed', '2026-12-06', '15:00', 'Shoreline Apt 9, Palm Jumeirah', 'Palm Jumeirah', '', 100, 50, 0, 0, 7.5, 157.5, 'card', true, 0, '', NULL, 15, 0, 0, 0, false, NULL, '', NULL, NULL, NULL, NULL, '2026-12-05 14:48:27.852708');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (52, 'LMJ29XP1B', 19, 3, 14, 'home', 'assigned', '2026-12-06', '17:00', 'Belgravia 3, JVC', 'JVC', '', 55, 50, 0, 0, 5.25, 110.25, 'cash', false, 0, '', NULL, 18, 0, 0, 0, false, NULL, '', NULL, NULL, NULL, NULL, '2026-12-05 14:48:27.854267');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (63, 'LMUGMIW2C', 15, 1, NULL, 'store', 'pending', '2026-12-06', '09:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 40, 0, 0, 0, 2, 42, 'salon', false, 0, '', NULL, 100, 0, 0, 0, false, NULL, '', NULL, NULL, NULL, NULL, '2026-12-05 20:07:33.129424');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (10, 'LM25F1', 17, 2, 11, 'store', 'completed', '2026-12-03', '18:00', 'Marina Walk, Shop 12, Dubai Marina', 'Dubai Marina', '', 300, 0, 0, 0, 15, 315, 'salon', true, 0, '', NULL, 20, 60, 240, 90, true, 4, 'Absolutely loved it — will book again!', NULL, NULL, '2026-12-03 14:00:00', '2026-12-03 17:00:00', '2026-12-01 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (50, 'LMJ29XMDU', 15, 2, 11, 'store', 'assigned', '2026-12-06', '11:00', 'Marina Walk, Shop 12, Dubai Marina', 'Dubai Marina', '', 200, 0, 0, 0, 10, 210, 'salon', false, 0, '', NULL, 20, 0, 0, 0, false, NULL, '', NULL, NULL, NULL, NULL, '2026-12-05 14:48:27.85099');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (35, 'LM264Q', 19, 3, 14, 'home', 'completed', '2026-11-25', '10:00', 'Belgravia 3, JVC', 'JVC', '', 80, 50, 0, 0, 6.5, 136.5, 'card', true, 0, '', NULL, 18, 23.4, 106.6, 39, true, 4, 'Absolutely loved it — will book again!', '2026-11-25 05:20:00', '2026-11-25 05:55:00', '2026-11-25 06:00:00', '2026-11-25 07:20:00', '2026-11-23 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (45, 'LM26F0', 18, 2, 11, 'home', 'completed', '2026-11-22', '12:00', 'Shoreline Apt 9, Palm Jumeirah', 'Palm Jumeirah', '', 15, 50, 0, 0, 3.25, 68.25, 'card', true, 0, '', NULL, 20, 13, 52, 19.5, true, 5, 'Absolutely loved it — will book again!', '2026-11-22 07:20:00', '2026-11-22 07:55:00', '2026-11-22 08:00:00', '2026-11-22 08:15:00', '2026-11-20 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (6, 'LM25AX', 15, 1, 7, 'store', 'completed', '2026-12-04', '14:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 80, 0, 0, 0, 4, 84, 'wallet', true, 0, '', NULL, 100, 80, 0, 24, false, 5, '', NULL, NULL, '2026-12-04 10:00:00', '2026-12-04 11:30:00', '2026-12-02 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (39, 'LM268U', 18, 1, 10, 'store', 'completed', '2026-11-24', '14:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 220, 0, 0, 0, 11, 231, 'card', true, 0, '', NULL, 100, 220, 0, 66, true, 5, 'Absolutely loved it — will book again!', NULL, NULL, '2026-11-24 10:00:00', '2026-11-24 12:00:00', '2026-11-22 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (36, 'LM265R', 18, 1, 9, 'store', 'completed', '2026-11-25', '17:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 130, 0, 0, 0, 6.5, 136.5, 'card', true, 0, '', NULL, 100, 130, 0, 39, true, NULL, '', NULL, NULL, '2026-11-25 13:00:00', '2026-11-25 15:00:00', '2026-11-23 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (31, 'LM260M', 15, 3, 14, 'store', 'completed', '2026-11-26', '13:00', 'Jumeirah Beach Road, Villa 45', 'Jumeirah', '', 15, 0, 0, 0, 0.75, 15.75, 'salon', true, 0, '', NULL, 18, 2.7, 12.3, 4.5, true, 5, 'Absolutely loved it — will book again!', NULL, NULL, '2026-11-26 09:00:00', '2026-11-26 09:15:00', '2026-11-24 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (60, 'LMNQWKJLP', 15, 1, NULL, 'store', 'pending', '2026-12-06', '09:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 40, 0, 0, 0, 2, 42, 'salon', false, 0, '', NULL, 100, 0, 0, 0, false, NULL, '', NULL, NULL, NULL, NULL, '2026-12-05 16:59:35.396875');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (14, 'LM25J5', 15, 1, 6, 'store', 'completed', '2026-12-02', '14:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 220, 0, 0, 0, 11, 231, 'salon', true, 0, '', NULL, 100, 220, 0, 77, false, NULL, 'Absolutely loved it — will book again!', NULL, NULL, '2026-12-02 10:00:00', '2026-12-02 13:30:00', '2026-11-30 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (22, 'LM25RD', 17, 1, 8, 'store', 'completed', '2026-11-29', '13:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 699, 0, 0, 0, 34.95, 733.95, 'wallet', true, 0, '', NULL, 100, 699, 0, 209.7, false, NULL, '', NULL, NULL, '2026-11-29 09:00:00', '2026-11-29 09:45:00', '2026-11-27 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (13, 'LM25I4', 16, 1, 6, 'store', 'completed', '2026-12-02', '12:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 60, 0, 0, 0, 3, 63, 'card', true, 0, '', NULL, 100, 60, 0, 21, false, 4, '', NULL, NULL, '2026-12-02 08:00:00', '2026-12-02 09:30:00', '2026-11-30 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (55, 'LML9S9K1I', 15, 1, NULL, 'home', 'pending', '2026-12-05', '21:00', 'Marina Gate 2, Apt 1804', 'Dubai Marina', '', 80, 50, 0, 0, 6.5, 136.5, 'cash', false, 0, '', NULL, 100, 0, 0, 0, false, NULL, '', NULL, NULL, NULL, NULL, '2026-12-05 15:50:17.433316');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (2, 'LM256T', 16, 1, 8, 'store', 'completed', '2026-12-05', '16:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 999, 0, 0, 0, 49.95, 1048.95, 'card', true, 0, '', NULL, 100, 999, 0, 299.7, false, 5, '', NULL, NULL, '2026-12-05 12:00:00', '2026-12-05 13:45:00', '2026-12-03 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (16, 'LM25L7', 15, 1, 6, 'store', 'completed', '2026-12-01', '16:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 50, 0, 0, 0, 2.5, 52.5, 'salon', true, 0, '', NULL, 100, 50, 0, 17.5, false, 5, 'Absolutely loved it — will book again!', NULL, NULL, '2026-12-01 12:00:00', '2026-12-01 13:00:00', '2026-11-29 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (44, 'LM26DZ', 16, 3, 13, 'store', 'completed', '2026-11-22', '16:00', 'Jumeirah Beach Road, Villa 45', 'Jumeirah', '', 265, 0, 0, 0, 13.25, 278.25, 'card', true, 0, '', NULL, 18, 47.7, 217.3, 79.5, true, 5, '', NULL, NULL, '2026-11-22 12:00:00', '2026-11-22 14:45:00', '2026-11-20 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (11, 'LM25G2', 18, 3, 14, 'store', 'completed', '2026-12-02', '16:00', 'Jumeirah Beach Road, Villa 45', 'Jumeirah', '', 20, 0, 0, 0, 1, 21, 'salon', true, 0, '', NULL, 18, 3.6, 16.4, 6, false, 5, 'Absolutely loved it — will book again!', NULL, NULL, '2026-12-02 12:00:00', '2026-12-02 12:30:00', '2026-11-30 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (42, 'LM26BX', 18, 1, 10, 'store', 'completed', '2026-11-23', '14:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 50, 0, 0, 0, 2.5, 52.5, 'wallet', true, 0, '', NULL, 100, 50, 0, 15, true, 4, 'Absolutely loved it — will book again!', NULL, NULL, '2026-11-23 10:00:00', '2026-11-23 10:50:00', '2026-11-21 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (41, 'LM26AW', 16, 1, 7, 'store', 'completed', '2026-11-23', '10:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 60, 0, 0, 0, 3, 63, 'salon', true, 0, '', NULL, 100, 60, 0, 18, true, 5, '', NULL, NULL, '2026-11-23 06:00:00', '2026-11-23 07:10:00', '2026-11-21 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (46, 'LM26G1', 15, 2, 12, 'store', 'completed', '2026-11-22', '17:00', 'Marina Walk, Shop 12, Dubai Marina', 'Dubai Marina', '', 105, 0, 0, 0, 5.25, 110.25, 'wallet', true, 0, '', NULL, 20, 21, 84, 31.5, true, 4, '', NULL, NULL, '2026-11-22 13:00:00', '2026-11-22 16:00:00', '2026-11-20 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (40, 'LM269V', 17, 1, 10, 'store', 'completed', '2026-11-24', '12:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 80, 0, 0, 0, 4, 84, 'wallet', true, 0, '', NULL, 100, 80, 0, 24, true, 5, 'Absolutely loved it — will book again!', NULL, NULL, '2026-11-24 08:00:00', '2026-11-24 09:20:00', '2026-11-22 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (3, 'LM257U', 19, 1, 6, 'store', 'completed', '2026-12-05', '11:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 65, 0, 0, 0, 3.25, 68.25, 'salon', true, 0, '', NULL, 100, 65, 0, 22.75, false, 5, '', NULL, NULL, '2026-12-05 07:00:00', '2026-12-05 08:15:00', '2026-12-03 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (37, 'LM266S', 17, 1, 9, 'store', 'completed', '2026-11-25', '15:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 50, 0, 0, 0, 2.5, 52.5, 'wallet', true, 0, '', NULL, 100, 50, 0, 15, true, NULL, '', NULL, NULL, '2026-11-25 11:00:00', '2026-11-25 12:00:00', '2026-11-23 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (20, 'LM25PB', 19, 3, 13, 'store', 'completed', '2026-11-30', '16:00', 'Jumeirah Beach Road, Villa 45', 'Jumeirah', '', 50, 0, 0, 0, 2.5, 52.5, 'card', true, 0, '', NULL, 18, 9, 41, 15, false, 4, '', NULL, NULL, '2026-11-30 12:00:00', '2026-11-30 13:00:00', '2026-11-28 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (33, 'LM262O', 15, 2, 11, 'store', 'completed', '2026-11-26', '14:00', 'Marina Walk, Shop 12, Dubai Marina', 'Dubai Marina', '', 200, 0, 0, 0, 10, 210, 'salon', true, 0, '', NULL, 20, 40, 160, 60, true, NULL, 'Absolutely loved it — will book again!', NULL, NULL, '2026-11-26 10:00:00', '2026-11-26 13:30:00', '2026-11-24 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (43, 'LM26CY', 16, 3, 13, 'store', 'completed', '2026-11-23', '19:00', 'Jumeirah Beach Road, Villa 45', 'Jumeirah', '', 50, 0, 0, 0, 2.5, 52.5, 'wallet', true, 0, '', NULL, 18, 9, 41, 15, true, 5, '', NULL, NULL, '2026-11-23 15:00:00', '2026-11-23 16:00:00', '2026-11-21 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (32, 'LM261N', 17, 2, 11, 'store', 'completed', '2026-11-26', '13:00', 'Marina Walk, Shop 12, Dubai Marina', 'Dubai Marina', '', 40, 0, 0, 0, 2, 42, 'card', true, 0, '', NULL, 20, 8, 32, 12, true, 5, '', NULL, NULL, '2026-11-26 09:00:00', '2026-11-26 09:45:00', '2026-11-24 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (9, 'LM25E0', 18, 1, 9, 'store', 'completed', '2026-12-03', '17:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 15, 0, 0, 0, 0.75, 15.75, 'card', true, 0, '', NULL, 100, 15, 0, 4.5, false, 4, '', NULL, NULL, '2026-12-03 13:00:00', '2026-12-03 13:10:00', '2026-12-01 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (7, 'LM25BY', 17, 1, 10, 'home', 'completed', '2026-12-04', '14:00', 'Executive Towers B, 2201', 'Business Bay', '', 100, 50, 0, 0, 7.5, 157.5, 'card', true, 0, '', NULL, 100, 150, 0, 45, false, NULL, 'Absolutely loved it — will book again!', '2026-12-04 09:20:00', '2026-12-04 09:55:00', '2026-12-04 10:00:00', '2026-12-04 11:00:00', '2026-12-02 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (38, 'LM267T', 15, 1, 6, 'store', 'completed', '2026-11-24', '13:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 40, 0, 0, 0, 2, 42, 'card', true, 0, '', NULL, 100, 40, 0, 14, true, 5, 'Absolutely loved it — will book again!', NULL, NULL, '2026-11-24 09:00:00', '2026-11-24 10:00:00', '2026-11-22 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (15, 'LM25K6', 18, 1, 10, 'home', 'completed', '2026-12-01', '16:00', 'Shoreline Apt 9, Palm Jumeirah', 'Palm Jumeirah', '', 120, 50, 0, 0, 8.5, 178.5, 'card', true, 0, '', NULL, 100, 170, 0, 51, false, 4, 'Absolutely loved it — will book again!', '2026-12-01 11:20:00', '2026-12-01 11:55:00', '2026-12-01 12:00:00', '2026-12-01 13:00:00', '2026-11-29 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (48, 'LMJ29XJSQ', 16, 1, 6, 'home', 'in_progress', '2026-12-05', '18:30', 'Villa 12, Street 4, Emirates Hills', 'Emirates Hills', '', 99, 50, 0, 0, 7.45, 156.45, 'cash', false, 0, '', NULL, 100, 0, 0, 0, false, NULL, '', '2026-12-05 20:07:51.665', '2026-12-05 20:07:52.508', '2026-12-05 20:07:53.341', NULL, '2026-12-05 14:48:27.847659');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (26, 'LM25VH', 16, 1, 10, 'store', 'completed', '2026-11-28', '19:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 110, 0, 0, 0, 5.5, 115.5, 'wallet', true, 0, '', NULL, 100, 110, 0, 33, false, 4, '', NULL, NULL, '2026-11-28 15:00:00', '2026-11-28 16:30:00', '2026-11-26 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (12, 'LM25H3', 17, 1, 7, 'store', 'completed', '2026-12-02', '18:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 40, 0, 0, 0, 2, 42, 'wallet', true, 0, '', NULL, 100, 40, 0, 12, false, NULL, '', NULL, NULL, '2026-12-02 14:00:00', '2026-12-02 14:40:00', '2026-11-30 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (57, 'LMLF4XW8A', 15, 1, NULL, 'home', 'pending', '2026-12-05', '21:00', 'Marina Gate 2, Apt 1804, Dubai Marina', 'Dubai Marina', '', 90, 50, 0, 0, 7, 147, 'cash', false, 0, '', NULL, 100, 0, 0, 0, false, NULL, '', NULL, NULL, NULL, NULL, '2026-12-05 15:54:27.141667');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (24, 'LM25TF', 19, 1, 6, 'store', 'completed', '2026-11-29', '11:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 90, 0, 0, 0, 4.5, 94.5, 'salon', true, 0, '', NULL, 100, 90, 0, 31.5, false, NULL, '', NULL, NULL, '2026-11-29 07:00:00', '2026-11-29 08:45:00', '2026-11-27 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (25, 'LM25UG', 17, 1, 6, 'store', 'completed', '2026-11-28', '12:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 65, 0, 0, 0, 3.25, 68.25, 'salon', true, 0, '', NULL, 100, 65, 0, 22.75, false, NULL, 'Absolutely loved it — will book again!', NULL, NULL, '2026-11-28 08:00:00', '2026-11-28 09:00:00', '2026-11-26 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (30, 'LM25ZL', 18, 1, 6, 'home', 'completed', '2026-11-27', '19:00', 'Shoreline Apt 9, Palm Jumeirah', 'Palm Jumeirah', '', 40, 50, 0, 0, 4.5, 94.5, 'card', true, 0, '', NULL, 100, 90, 0, 31.5, true, 5, '', '2026-11-27 14:20:00', '2026-11-27 14:55:00', '2026-11-27 15:00:00', '2026-11-27 16:00:00', '2026-11-25 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (21, 'LM25QC', 17, 2, 11, 'home', 'completed', '2026-11-29', '10:00', 'Executive Towers B, 2201', 'Business Bay', '', 60, 50, 0, 0, 5.5, 115.5, 'card', true, 0, '', NULL, 20, 22, 88, 33, true, NULL, 'Absolutely loved it — will book again!', '2026-11-29 05:20:00', '2026-11-29 05:55:00', '2026-11-29 06:00:00', '2026-11-29 07:15:00', '2026-11-27 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (49, 'LMJ29XK6P', 17, 1, 6, 'store', 'completed', '2026-12-05', '13:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 180, 0, 0, 0, 9, 189, 'card', true, 0, '', NULL, 100, 180, 0, 63, false, NULL, '', NULL, NULL, '2026-12-05 16:52:17.367', '2026-12-05 16:52:26.803', '2026-12-05 14:48:27.849284');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (1, 'LM255S', 17, 1, 10, 'store', 'completed', '2026-12-05', '15:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 120, 0, 0, 0, 6, 126, 'card', true, 0, '', NULL, 100, 120, 0, 36, false, 5, '', NULL, NULL, '2026-12-05 11:00:00', '2026-12-05 12:00:00', '2026-12-03 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (27, 'LM25WI', 16, 1, 7, 'home', 'completed', '2026-11-28', '13:00', 'Villa 12, Street 4, Emirates Hills', 'Emirates Hills', '', 70, 50, 0, 0, 6, 126, 'card', true, 0, '', NULL, 100, 120, 0, 36, false, NULL, 'Absolutely loved it — will book again!', '2026-11-28 08:20:00', '2026-11-28 08:55:00', '2026-11-28 09:00:00', '2026-11-28 10:10:00', '2026-11-26 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (23, 'LM25SE', 15, 1, 10, 'store', 'completed', '2026-11-29', '14:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 80, 0, 0, 0, 4, 84, 'card', true, 0, '', NULL, 100, 80, 0, 24, false, 5, '', NULL, NULL, '2026-11-29 10:00:00', '2026-11-29 11:00:00', '2026-11-27 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (56, 'LMLAU2WZP', 15, 2, 11, 'store', 'completed', '2026-12-06', '12:00', 'Marina Walk, Shop 12, Dubai Marina', 'Dubai Marina', '', 200, 0, 0, 0, 10, 210, 'salon', true, 0, '', NULL, 20, 40, 160, 60, true, NULL, '', NULL, NULL, '2026-12-05 15:51:06.744', '2026-12-05 15:51:06.813', '2026-12-05 15:51:06.441169');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (8, 'LM25CZ', 19, 1, 7, 'store', 'completed', '2026-12-03', '18:00', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '', 160, 0, 0, 0, 8, 168, 'wallet', true, 0, '', NULL, 100, 160, 0, 48, false, 5, '', NULL, NULL, '2026-12-03 14:00:00', '2026-12-03 16:45:00', '2026-12-01 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (19, 'LM25OA', 16, 1, 10, 'home', 'completed', '2026-11-30', '17:00', 'Villa 12, Street 4, Emirates Hills', 'Emirates Hills', '', 125, 50, 0, 0, 8.75, 183.75, 'cash', true, 183.75, '', NULL, 100, 175, 0, 52.5, false, 5, 'Absolutely loved it — will book again!', '2026-11-30 12:20:00', '2026-11-30 12:55:00', '2026-11-30 13:00:00', '2026-11-30 14:10:00', '2026-11-28 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (47, 'LMJ29XHOS', 15, 1, 6, 'home', 'completed', '2026-12-05', '16:00', 'Marina Gate 2, Apt 1804, Dubai Marina', 'Dubai Marina', '', 250, 50, 0, 0, 15, 315, 'cash', true, 315, '', NULL, 100, 300, 0, 105, false, NULL, '', '2026-12-05 16:52:14.337', '2026-12-05 16:52:15.864', '2026-12-05 16:52:20.603', '2026-12-05 20:07:56.979', '2026-12-05 14:48:27.845852');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (17, 'LM25M8', 18, 2, 11, 'home', 'completed', '2026-12-01', '14:00', 'Shoreline Apt 9, Palm Jumeirah', 'Palm Jumeirah', '', 20, 50, 0, 0, 3.5, 73.5, 'cash', true, 73.5, '', NULL, 20, 14, 56, 21, true, 5, 'Absolutely loved it — will book again!', '2026-12-01 09:20:00', '2026-12-01 09:55:00', '2026-12-01 10:00:00', '2026-12-01 10:30:00', '2026-11-29 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (28, 'LM25XJ', 15, 2, 12, 'home', 'completed', '2026-11-27', '17:00', 'Marina Gate 2, Apt 1804, Dubai Marina', 'Dubai Marina', '', 90, 50, 0, 0, 7, 147, 'cash', true, 147, '', NULL, 20, 28, 112, 42, true, 5, '', '2026-11-27 12:20:00', '2026-11-27 12:55:00', '2026-11-27 13:00:00', '2026-11-27 14:30:00', '2026-11-25 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (5, 'LM259W', 17, 1, 6, 'home', 'completed', '2026-12-04', '12:00', 'Executive Towers B, 2201', 'Business Bay', '', 50, 50, 0, 0, 5, 105, 'cash', true, 105, '', NULL, 100, 100, 0, 35, false, 5, 'Absolutely loved it — will book again!', '2026-12-04 07:20:00', '2026-12-04 07:55:00', '2026-12-04 08:00:00', '2026-12-04 08:45:00', '2026-12-02 08:00:00');
INSERT INTO public.bookings (id, code, customer_id, partner_id, staff_id, type, status, date, "time", address, area, notes, subtotal, home_fee, discount, card_paid, vat, total, payment_method, paid, cash_collected, coupon_code, card_id, commission_rate, platform_fee, partner_net, staff_commission, settled, rating, review, departed_at, arrived_at, started_at, completed_at, created_at) VALUES (18, 'LM25N9', 18, 3, 14, 'home', 'completed', '2026-11-30', '19:00', 'Shoreline Apt 9, Palm Jumeirah', 'Palm Jumeirah', '', 40, 50, 0, 0, 4.5, 94.5, 'cash', true, 94.5, '', NULL, 18, 16.2, 73.8, 27, false, 5, 'Absolutely loved it — will book again!', '2026-11-30 14:20:00', '2026-11-30 14:55:00', '2026-11-30 15:00:00', '2026-11-30 15:50:00', '2026-11-28 08:00:00');


--
-- Data for Name: card_tx; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.card_tx (id, card_id, type, amount, sessions, note, operator_id, created_at) VALUES (1, 1, 'issue', 2000, 0, 'Purchased AED 2,000 (bonus AED 200)', 1, '2026-12-05 14:48:27.862754');
INSERT INTO public.card_tx (id, card_id, type, amount, sessions, note, operator_id, created_at) VALUES (2, 1, 'consume', -350, 0, 'Deep Cleansing Facial', 1, '2026-12-05 14:48:27.862754');
INSERT INTO public.card_tx (id, card_id, type, amount, sessions, note, operator_id, created_at) VALUES (3, 2, 'issue', 0, 10, '10-session package', 1, '2026-12-05 14:48:27.862754');
INSERT INTO public.card_tx (id, card_id, type, amount, sessions, note, operator_id, created_at) VALUES (4, 2, 'consume', 0, -3, '3 visits', 1, '2026-12-05 14:48:27.862754');
INSERT INTO public.card_tx (id, card_id, type, amount, sessions, note, operator_id, created_at) VALUES (5, 3, 'issue', 5000, 0, 'Platinum card', 1, '2026-12-05 14:48:27.862754');
INSERT INTO public.card_tx (id, card_id, type, amount, sessions, note, operator_id, created_at) VALUES (6, 1, 'consume', -100, 0, 'test', 1, '2026-12-05 14:50:51.714474');
INSERT INTO public.card_tx (id, card_id, type, amount, sessions, note, operator_id, created_at) VALUES (8, 1, 'consume', -10, 0, '', 1, '2026-12-05 16:53:35.000536');


--
-- Data for Name: coupons; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.coupons (id, code, user_id, title, type, value, min_spend, expires_at, status, reusable, used_at, used_by, booking_code, created_at) VALUES (4, 'SW-BDAY20', 15, 'Birthday treat — 20% off', 'percent', 20, 0, '2027-06-30', 'active', false, NULL, NULL, '', '2026-12-05 14:48:27.863696');
INSERT INTO public.coupons (id, code, user_id, title, type, value, min_spend, expires_at, status, reusable, used_at, used_by, booking_code, created_at) VALUES (3, 'SW-50OFF', 15, 'AED 50 off — loyalty gift', 'fixed', 50, 250, '2027-03-31', 'used', false, '2026-12-05 14:50:51.453', 15, 'LMJ5CQH9N', '2026-12-05 14:48:27.863696');
INSERT INTO public.coupons (id, code, user_id, title, type, value, min_spend, expires_at, status, reusable, used_at, used_by, booking_code, created_at) VALUES (1, 'WELCOME15', NULL, '15% off your first booking', 'percent', 15, 100, '2027-12-31', 'active', true, NULL, NULL, '', '2026-12-05 14:48:27.863696');
INSERT INTO public.coupons (id, code, user_id, title, type, value, min_spend, expires_at, status, reusable, used_at, used_by, booking_code, created_at) VALUES (2, 'HOME30', NULL, 'AED 30 off home services over AED 150', 'fixed', 30, 150, '2027-12-31', 'active', true, NULL, NULL, '', '2026-12-05 14:48:27.863696');


--
-- Data for Name: inventory_items; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (4, 1, 'K18-004', 'K18 Leave-in Mask 50ml', 'Hair Treatments', 'tube', 22, 6, 210, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (5, 1, 'CLR-005', 'Wella Koleston Colour Tube', 'Hair Colour', 'tube', 160, 40, 32, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (6, 1, 'GEL-010', 'OPI GelColor Polish', 'Nails', 'bottle', 120, 30, 45, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (7, 1, 'BIAB-011', 'BIAB Builder Gel 15ml', 'Nails', 'jar', 35, 10, 70, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (9, 1, 'LSH-020', 'Volume Lash Trays 0.07', 'Lashes', 'tray', 60, 20, 35, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (10, 1, 'GLU-021', 'Lash Adhesive 5ml', 'Lashes', 'bottle', 8, 10, 85, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (11, 1, 'WAX-030', 'Hard Wax Beads 1kg', 'Waxing', 'bag', 30, 8, 55, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (12, 1, 'HYD-040', 'HydraFacial Serum Kit', 'Skin', 'kit', 12, 4, 450, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (13, 1, 'MSK-041', '24K Gold Collagen Mask', 'Skin', 'pcs', 100, 25, 18, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (14, 1, 'HEN-050', 'Organic Henna Cones', 'Henna', 'pcs', 200, 50, 4, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (15, 1, 'TWL-060', 'Disposable Towels (100)', 'Consumables', 'pack', 45, 15, 30, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (16, 1, 'OIL-070', 'Argan Massage Oil 1L', 'Spa', 'bottle', 14, 5, 90, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (17, 1, 'MOR-071', 'Moroccan Black Soap 1kg', 'Spa', 'jar', 3, 5, 60, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (19, 2, 'GEL-010', 'OPI GelColor Polish', 'Nails', 'bottle', 28, 10, 45, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (20, 2, 'TWL-060', 'Disposable Towels (100)', 'Consumables', 'pack', 4, 5, 30, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (22, 3, 'LSH-020', 'Volume Lash Trays 0.07', 'Lashes', 'tray', 12, 5, 35, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (21, 3, 'CLR-005', 'Wella Koleston Colour Tube', 'Hair Colour', 'tube', 39, 10, 32, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (8, 1, 'ACR-012', 'Acrylic Powder 140g', 'Nails', 'jar', 14, 5, 120, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (2, 1, 'BTX-002', 'Hair Botox Mask 500ml', 'Hair Treatments', 'jar', 18, 5, 260, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (1, 1, 'KER-001', 'Keratin Smoothing Solution 1L', 'Hair Treatments', 'bottle', 24, 6, 380, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (3, 1, 'OLA-003', 'Olaplex No.3 100ml', 'Hair Treatments', 'bottle', 40, 10, 95, '');
INSERT INTO public.inventory_items (id, warehouse_id, sku, name, category, unit, stock, min_stock, cost, image) VALUES (18, 2, 'OLA-003', 'Olaplex No.3 100ml', 'Hair Treatments', 'bottle', 40, 3, 95, '');


--
-- Data for Name: member_cards; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.member_cards (id, code, user_id, name, type, balance, sessions, service_id, expires_at, status, created_at) VALUES (2, 'LMC-100002', 15, 'Gel Mani-Pedi × 10', 'sessions', 0, 7, 43, '2027-06-30', 'active', '2026-12-05 14:48:27.861729');
INSERT INTO public.member_cards (id, code, user_id, name, type, balance, sessions, service_id, expires_at, status, created_at) VALUES (3, 'LMC-100003', 16, 'Platinum Value Card', 'value', 4200, 0, NULL, '2027-12-31', 'active', '2026-12-05 14:48:27.861729');
INSERT INTO public.member_cards (id, code, user_id, name, type, balance, sessions, service_id, expires_at, status, created_at) VALUES (1, 'LMC-100001', 15, 'Gold Value Card', 'value', 1540, 0, NULL, '2027-12-31', 'active', '2026-12-05 14:48:27.861729');


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.messages (id, sender_id, recipient_id, body, read_at, created_at) VALUES (1, 15, 1, 'Hi! Can Layla bring the Olaplex treatment for my home booking today?', NULL, '2026-12-05 13:48:27.865');
INSERT INTO public.messages (id, sender_id, recipient_id, body, read_at, created_at) VALUES (3, 1, 6, 'Layla, please carry the Olaplex No.3 for Sarah''s 4pm home visit in Marina.', NULL, '2026-12-05 14:00:07.865');
INSERT INTO public.messages (id, sender_id, recipient_id, body, read_at, created_at) VALUES (2, 1, 15, 'Of course Sarah — it''s added. Layla will message you when she departs. 💛', '2026-12-05 16:51:46.573', '2026-12-05 13:58:27.865');


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (1, 15, 'Welcome to Lumière ✨', 'Use WELCOME15 for 15% off your first booking.', '/account?tab=wallet', NULL, '2026-12-05 14:48:27.866338');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (7, 15, 'Your artist is confirmed 💖', 'Layla Mansour will take care of booking LMJ5CQH9N (2026-12-06 14:00).', '/account?tab=bookings', NULL, '2026-12-05 14:50:51.478015');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (8, 1, 'Job LMJ5CQH9N accepted', 'Layla Mansour accepted the job', '/partner?tab=orders', NULL, '2026-12-05 14:50:51.479261');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (9, 15, '🚗 Layla Mansour is on the way', 'Booking LMJ5CQH9N — your artist has departed.', '/account?tab=bookings', NULL, '2026-12-05 14:50:51.494123');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (10, 15, '📍 Layla Mansour has arrived', 'Booking LMJ5CQH9N', '/account?tab=bookings', NULL, '2026-12-05 14:50:51.509955');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (12, 1, '⚠️ Cash mismatch LMJ5CQH9N', 'Layla Mansour collected AED 300, due AED 367.5', '/admin?tab=bookings', NULL, '2026-12-05 14:50:51.622961');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (13, 1, '💬 Sarah Williams', 'Hello from test', '/admin?tab=messages', NULL, '2026-12-05 14:50:51.683559');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (14, 15, 'Card redeemed: Gold Value Card', 'AED -100', '/account?tab=wallet', NULL, '2026-12-05 14:50:51.715256');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (26, 1, 'New salon booking LML9KIBFD', 'Women''s Haircut & Blow Dry · 2026-12-05 21:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 15:50:07.38869');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (27, 7, 'New salon booking LML9KIBFD', 'Women''s Haircut & Blow Dry · 2026-12-05 21:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 15:50:07.38869');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (28, 6, 'New salon booking LML9KIBFD', 'Women''s Haircut & Blow Dry · 2026-12-05 21:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 15:50:07.38869');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (34, 2, 'New salon booking LMLAU2WZP', 'Balayage · 2026-12-06 12:00 · Rose Gold Beauty Lounge', '/staff', NULL, '2026-12-05 15:51:06.446355');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (35, 1, 'New salon booking LMLAU2WZP', 'Balayage · 2026-12-06 12:00 · Rose Gold Beauty Lounge', '/staff', NULL, '2026-12-05 15:51:06.446355');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (37, 15, 'Your artist: Chloe Martin', 'Booking LMLAU2WZP 2026-12-06 12:00', '/account?tab=bookings', NULL, '2026-12-05 15:51:06.654058');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (45, 1, 'New salon booking LMNE8JDXX', 'Women''s Haircut & Blow Dry · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 16:49:44.383689');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (46, 7, 'New salon booking LMNE8JDXX', 'Women''s Haircut & Blow Dry · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 16:49:44.383689');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (47, 6, 'New salon booking LMNE8JDXX', 'Women''s Haircut & Blow Dry · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 16:49:44.383689');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (54, 16, 'Your artist is confirmed 💖', 'Layla Mansour will take care of booking LMJ29XJSQ (2026-12-05 18:30).', '/account?tab=bookings', NULL, '2026-12-05 16:52:12.72369');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (55, 1, 'Job LMJ29XJSQ accepted', 'Layla Mansour accepted the job', '/partner?tab=orders', NULL, '2026-12-05 16:52:12.725106');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (56, 15, '🚗 Layla Mansour is on the way', 'Booking LMJ29XHOS — your artist has departed.', '/account?tab=bookings', NULL, '2026-12-05 16:52:14.33878');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (57, 15, '📍 Layla Mansour has arrived', 'Booking LMJ29XHOS', '/account?tab=bookings', NULL, '2026-12-05 16:52:15.866206');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (60, 15, 'Your artist: Chloe Martin', 'Booking LMJ29XMDU 2026-12-06 11:00', '/account?tab=bookings', NULL, '2026-12-05 16:52:47.182121');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (65, 19, 'Your artist: Ana Lima', 'Booking LMJ29XP1B 2026-12-06 17:00', '/account?tab=bookings', NULL, '2026-12-05 16:53:09.226731');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (68, 15, 'Card redeemed: Gold Value Card', 'AED -10', '/account?tab=wallet', NULL, '2026-12-05 16:53:35.001286');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (80, 5, '🎉 Your partnership is approved', 'Palm Serenity Spa', '/partner', NULL, '2026-12-05 16:56:19.929419');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (83, 1, 'New salon booking LMNQWKJLP', 'Wash & Blow Dry — Short · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 16:59:35.401865');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (84, 7, 'New salon booking LMNQWKJLP', 'Wash & Blow Dry — Short · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 16:59:35.401865');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (85, 6, 'New salon booking LMNQWKJLP', 'Wash & Blow Dry — Short · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 16:59:35.401865');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (88, 1, 'New salon booking LMNRLLEXJ', 'Women''s Haircut & Blow Dry · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 17:00:07.836101');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (89, 7, 'New salon booking LMNRLLEXJ', 'Women''s Haircut & Blow Dry · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 17:00:07.836101');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (90, 6, 'New salon booking LMNRLLEXJ', 'Women''s Haircut & Blow Dry · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 17:00:07.836101');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (148, 1, 'New salon booking LMUGMIW2C', 'Women''s Haircut & Blow Dry · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 20:07:33.133492');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (149, 7, 'New salon booking LMUGMIW2C', 'Women''s Haircut & Blow Dry · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 20:07:33.133492');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (150, 6, 'New salon booking LMUGMIW2C', 'Women''s Haircut & Blow Dry · 2026-12-06 09:00 · Lumière Flagship · Downtown', '/staff', NULL, '2026-12-05 20:07:33.133492');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (151, 15, 'Your artist is confirmed 💖', 'Layla Mansour will take care of booking LML9KIBFD (2026-12-05 21:00).', '/account?tab=bookings', NULL, '2026-12-05 20:07:49.848727');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (152, 1, 'Job LML9KIBFD accepted', 'Layla Mansour accepted the job', '/partner?tab=orders', NULL, '2026-12-05 20:07:49.85047');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (153, 16, '🚗 Layla Mansour is on the way', 'Booking LMJ29XJSQ — your artist has departed.', '/account?tab=bookings', NULL, '2026-12-05 20:07:51.666789');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (154, 16, '📍 Layla Mansour has arrived', 'Booking LMJ29XJSQ', '/account?tab=bookings', NULL, '2026-12-05 20:07:52.509272');
INSERT INTO public.notifications (id, user_id, title, body, link, read_at, created_at) VALUES (156, 1, '⚠️ Cash mismatch LMJ29XHOS', 'Layla Mansour collected AED 120, due AED 420', '/admin?tab=bookings', NULL, '2026-12-05 20:07:56.98507');


--
-- Data for Name: partners; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.partners (id, name, type, owner_id, description, address, area, phone, image, commission_rate, offers_home, offers_store, open_time, close_time, online, status, rating, trade_license, created_at) VALUES (3, 'Jumeirah Glow Studio', 'salon', 3, 'Villa salon specialising in keratin, hair botox & nails.', 'Jumeirah Beach Road, Villa 45', 'Jumeirah', '+971502220003', 'https://images.pexels.com/photos/13068358/pexels-photo-13068358.jpeg?auto=compress&cs=tinysrgb&w=1200', 18, true, true, '10:00', '22:00', true, 'approved', 4.7, '', '2026-12-05 14:48:26.625777');
INSERT INTO public.partners (id, name, type, owner_id, description, address, area, phone, image, commission_rate, offers_home, offers_store, open_time, close_time, online, status, rating, trade_license, created_at) VALUES (4, 'Sofia Ivanova · Lash Artist', 'freelancer', 4, 'Independent lash & brow artist — home service only.', 'Cluster T, JLT', 'JLT', '+971502220004', 'https://images.pexels.com/photos/13690113/pexels-photo-13690113.jpeg?auto=compress&cs=tinysrgb&w=1200', 15, true, false, '10:00', '22:00', true, 'approved', 5, '', '2026-12-05 14:48:26.625777');
INSERT INTO public.partners (id, name, type, owner_id, description, address, area, phone, image, commission_rate, offers_home, offers_store, open_time, close_time, online, status, rating, trade_license, created_at) VALUES (2, 'Rose Gold Beauty Lounge', 'salon', 2, 'Boutique colour & lash studio on Marina Walk with sea views.', 'Marina Walk, Shop 12, Dubai Marina', 'Dubai Marina', '+971502220002', 'https://images.pexels.com/photos/7195809/pexels-photo-7195809.jpeg?auto=compress&cs=tinysrgb&w=1200', 20, true, true, '10:00', '22:00', true, 'approved', 4.8, '', '2026-12-05 14:48:26.625777');
INSERT INTO public.partners (id, name, type, owner_id, description, address, area, phone, image, commission_rate, offers_home, offers_store, open_time, close_time, online, status, rating, trade_license, created_at) VALUES (1, 'Lumière Flagship · Downtown', 'hq', 1, 'Our 6,000 sq ft flagship overlooking Burj Khalifa — private suites, Moroccan hammam and bridal atelier.', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'Downtown Dubai', '+971501110001', '/images/hero-dubai.jpg', 100, true, true, '09:00', '23:00', true, 'approved', 4.9, '', '2026-12-05 14:48:26.307663');
INSERT INTO public.partners (id, name, type, owner_id, description, address, area, phone, image, commission_rate, offers_home, offers_store, open_time, close_time, online, status, rating, trade_license, created_at) VALUES (5, 'Palm Serenity Spa', 'salon', 5, 'Day spa on the Palm — Moroccan bath & massage.', 'Golden Mile 4, Palm Jumeirah', 'Palm Jumeirah', '+971502220005', 'https://images.pexels.com/photos/7195797/pexels-photo-7195797.jpeg?auto=compress&cs=tinysrgb&w=1200', 20, true, true, '10:00', '22:00', true, 'pending', 4.8, 'DED-1188234', '2026-12-05 14:48:26.625777');


--
-- Data for Name: push_subs; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: radio_groups; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.radio_groups (id, partner_id, name, description, created_by, created_at) VALUES (9, 2, 'Rose dispatch', '', 1, '2026-12-06 15:29:39.092268');
INSERT INTO public.radio_groups (id, partner_id, name, description, created_by, created_at) VALUES (6, 1, 'Downtown dispatch', 'Flagship stylists + platform admin', 1, '2026-12-06 14:38:09.719397');


--
-- Data for Name: radio_members; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.radio_members (id, group_id, user_id, added_by, added_at) VALUES (12, 6, 1, 1, '2026-12-06 14:38:09.719397');
INSERT INTO public.radio_members (id, group_id, user_id, added_by, added_at) VALUES (13, 6, 7, 1, '2026-12-06 14:38:09.719397');
INSERT INTO public.radio_members (id, group_id, user_id, added_by, added_at) VALUES (14, 6, 8, 1, '2026-12-06 14:38:09.719397');
INSERT INTO public.radio_members (id, group_id, user_id, added_by, added_at) VALUES (15, 6, 6, 1, '2026-12-06 14:38:09.719397');
INSERT INTO public.radio_members (id, group_id, user_id, added_by, added_at) VALUES (16, 9, 2, 1, '2026-12-06 15:29:39.109863');
INSERT INTO public.radio_members (id, group_id, user_id, added_by, added_at) VALUES (17, 9, 12, 1, '2026-12-06 15:29:39.110841');
INSERT INTO public.radio_members (id, group_id, user_id, added_by, added_at) VALUES (18, 9, 11, 1, '2026-12-06 15:29:39.111465');


--
-- Data for Name: radio_messages; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (3, 'hair', 'Women''s Haircut & Blow Dry', '女士剪发 + 吹造型', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 40, 75, 'https://images.pexels.com/photos/7755251/pexels-photo-7755251.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 2);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (4, 'hair', 'Fringe / Bangs Trim', '刘海修剪', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 15, 15, 'https://images.pexels.com/photos/3993467/pexels-photo-3993467.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 3);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (5, 'hair', 'Hollywood Waves & Curls', '好莱坞大波浪', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 40, 60, 'https://images.pexels.com/photos/7440125/pexels-photo-7440125.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 4);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (6, 'hair', 'Evening Updo & Hairstyling', '晚宴盘发造型', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 60, 75, 'https://images.pexels.com/photos/28994566/pexels-photo-28994566.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 5);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (7, 'hair', 'Girls'' Haircut (Under 12)', '女童剪发（12岁以下）', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 20, 30, 'https://images.pexels.com/photos/696285/pexels-photo-696285.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 6);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (8, 'hair', 'Tape-in Hair Extensions (Full Set)', '胶带接发（全套）', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 300, 180, 'https://images.pexels.com/photos/14615064/pexels-photo-14615064.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 7);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (9, 'color', 'Root Touch-Up', '补染发根', 'Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.', '认证染发师定制色彩，含 Olaplex 保护，可选无氨染膏。', 60, 90, 'https://images.pexels.com/photos/4981460/pexels-photo-4981460.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 8);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (10, 'color', 'Full Hair Colour — Medium', '全头染色（中长发）', 'Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.', '认证染发师定制色彩，含 Olaplex 保护，可选无氨染膏。', 100, 120, 'https://images.pexels.com/photos/3993323/pexels-photo-3993323.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 9);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (11, 'color', 'Balayage', '手刷挑染 Balayage', 'Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.', '认证染发师定制色彩，含 Olaplex 保护，可选无氨染膏。', 200, 210, 'https://images.pexels.com/photos/7752412/pexels-photo-7752412.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, true, 10);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (12, 'color', 'Full Head Highlights', '全头挑染', 'Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.', '认证染发师定制色彩，含 Olaplex 保护，可选无氨染膏。', 150, 180, 'https://images.pexels.com/photos/8468125/pexels-photo-8468125.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 11);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (13, 'color', 'Ombré / Sombré', '渐变染', 'Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.', '认证染发师定制色彩，含 Olaplex 保护，可选无氨染膏。', 150, 180, 'https://images.pexels.com/photos/6391646/pexels-photo-6391646.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 12);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (14, 'color', 'Toner & Gloss', '调色光泽护理', 'Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.', '认证染发师定制色彩，含 Olaplex 保护，可选无氨染膏。', 40, 45, 'https://images.pexels.com/photos/4981476/pexels-photo-4981476.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 13);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (15, 'color', 'Colour Correction (from)', '颜色修正（起价）', 'Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.', '认证染发师定制色彩，含 Olaplex 保护，可选无氨染膏。', 150, 300, 'https://images.pexels.com/photos/2799605/pexels-photo-2799605.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 14);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (16, 'color', 'Bleach & Lightening', '漂发提亮', 'Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.', '认证染发师定制色彩，含 Olaplex 保护，可选无氨染膏。', 100, 150, 'https://images.pexels.com/photos/3993140/pexels-photo-3993140.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 15);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (18, 'treatments', 'Keratin Treatment — Medium Hair', '角蛋白直发护理（中长发）', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 180, 180, 'https://images.pexels.com/photos/3356211/pexels-photo-3356211.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, true, 17);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (19, 'treatments', 'Keratin Treatment — Long Hair', '角蛋白直发护理（长发）', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 220, 210, 'https://images.pexels.com/photos/23349912/pexels-photo-23349912.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 18);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (20, 'treatments', 'Hair Botox — Short Hair', '头发肉毒素修复（短发）', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 200, 120, 'https://images.pexels.com/photos/10416604/pexels-photo-10416604.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, true, 19);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (21, 'treatments', 'Hair Botox — Long Hair', '头发肉毒素修复（长发）', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 250, 150, 'https://images.pexels.com/photos/8789139/pexels-photo-8789139.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 20);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (23, 'treatments', 'Nanoplastia Smoothing', '纳米塑形直发', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 200, 210, 'https://images.pexels.com/photos/7195801/pexels-photo-7195801.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 22);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (26, 'treatments', 'K18 Molecular Repair', 'K18 分子修复', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 50, 45, 'https://images.pexels.com/photos/10028673/pexels-photo-10028673.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 25);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (27, 'treatments', 'Kérastase Fusio-Dose Ritual', '卡诗定制护理', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 50, 45, 'https://images.pexels.com/photos/14615064/pexels-photo-14615064.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 26);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (28, 'treatments', 'Moroccanoil Hair Spa', '摩洛哥油头发 SPA', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 50, 60, 'https://images.pexels.com/photos/7755521/pexels-photo-7755521.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 27);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (30, 'nails', 'Classic Manicure', '经典修手', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 40, 40, 'https://images.pexels.com/photos/3736313/pexels-photo-3736313.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 29);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (31, 'nails', 'Gel Manicure', '凝胶美甲', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 60, 60, 'https://images.pexels.com/photos/3997384/pexels-photo-3997384.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 30);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (32, 'nails', 'Russian Manicure', '俄式美甲', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 80, 90, 'https://images.pexels.com/photos/3997397/pexels-photo-3997397.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 31);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (33, 'nails', 'BIAB Builder Gel', 'BIAB 建构凝胶', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 80, 90, 'https://images.pexels.com/photos/18112338/pexels-photo-18112338.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 32);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (34, 'nails', 'Acrylic Extensions — Full Set', '丙烯酸延长甲（全套）', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 80, 120, 'https://images.pexels.com/photos/3997381/pexels-photo-3997381.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 33);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (35, 'nails', 'Gel Extensions / Polygel', '凝胶延长 / Polygel', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 100, 120, 'https://images.pexels.com/photos/3997392/pexels-photo-3997392.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 34);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (36, 'nails', 'Nail Art (Full Set)', '美甲彩绘（全套）', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 20, 30, 'https://images.pexels.com/photos/5681800/pexels-photo-5681800.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 35);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (37, 'nails', 'Gel Removal', '卸甲', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 10, 20, 'https://images.pexels.com/photos/9099607/pexels-photo-9099607.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 36);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (38, 'nails', 'French Tips Add-on', '法式边加购', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 15, 15, 'https://images.pexels.com/photos/3997391/pexels-photo-3997391.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 37);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (39, 'nails', 'Classic Pedicure', '经典修脚', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 40, 50, 'https://images.pexels.com/photos/31091766/pexels-photo-31091766.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 38);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (40, 'nails', 'Gel Pedicure', '凝胶修脚', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 70, 70, 'https://images.pexels.com/photos/31091768/pexels-photo-31091768.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 39);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (41, 'nails', 'Spa Pedicure with Scrub & Mask', '足部 SPA（磨砂 + 面膜）', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 60, 75, 'https://images.pexels.com/photos/7755554/pexels-photo-7755554.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 40);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (42, 'nails', 'Medical Pedicure', '医学修脚', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 80, 75, 'https://images.pexels.com/photos/18441298/pexels-photo-18441298.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 41);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (43, 'nails', 'Gel Mani-Pedi Combo', '凝胶手足套餐', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', '医院级消毒工具，5-free 纯素甲油，细致死皮护理。', 99, 120, 'https://images.pexels.com/photos/3997390/pexels-photo-3997390.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 42);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (45, 'lashes', 'Hybrid Lash Extensions', '混合睫毛嫁接', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 75, 135, 'https://images.pexels.com/photos/33637609/pexels-photo-33637609.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 44);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (46, 'lashes', 'Volume Lash Extensions', '浓密睫毛嫁接', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 100, 150, 'https://images.pexels.com/photos/5128267/pexels-photo-5128267.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 45);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (47, 'lashes', 'Mega Volume Lashes', '超浓密睫毛', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 120, 180, 'https://images.pexels.com/photos/38194468/pexels-photo-38194468.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 46);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (48, 'lashes', 'Lash Infill (2–3 weeks)', '睫毛补种（2–3周）', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 40, 75, 'https://images.pexels.com/photos/7298696/pexels-photo-7298696.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 47);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (50, 'lashes', 'Brow Lamination & Tint', '眉毛定型 + 染色', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 50, 60, 'https://images.pexels.com/photos/31261686/pexels-photo-31261686.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 49);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (51, 'lashes', 'Henna Brows', '海娜染眉', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 30, 45, 'https://images.pexels.com/photos/8558520/pexels-photo-8558520.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 50);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (52, 'lashes', 'Brow Shaping & Tint', '修眉 + 染眉', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 20, 30, 'https://images.pexels.com/photos/8558546/pexels-photo-8558546.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 51);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (53, 'lashes', 'Microblading', '半永久飘眉', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 100, 150, 'https://images.pexels.com/photos/8558531/pexels-photo-8558531.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 52);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (54, 'waxing', 'Eyebrow Threading', '线面修眉', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 5, 15, 'https://images.pexels.com/photos/31261686/pexels-photo-31261686.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 53);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (55, 'waxing', 'Upper Lip Threading', '唇毛线面', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 5, 10, 'https://images.pexels.com/photos/8558546/pexels-photo-8558546.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 54);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (56, 'waxing', 'Full Face Threading', '全脸线面', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 30, 30, 'https://images.pexels.com/photos/3724431/pexels-photo-3724431.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 55);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (57, 'waxing', 'Full Legs Waxing', '全腿蜜蜡', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 40, 45, 'https://images.pexels.com/photos/6763618/pexels-photo-6763618.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 56);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (58, 'waxing', 'Half Legs Waxing', '半腿蜜蜡', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 30, 30, 'https://images.pexels.com/photos/6763621/pexels-photo-6763621.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 57);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (59, 'waxing', 'Full Arms Waxing', '全臂蜜蜡', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 40, 30, 'https://images.pexels.com/photos/6763570/pexels-photo-6763570.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 58);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (60, 'waxing', 'Underarms Waxing', '腋下蜜蜡', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 15, 15, 'https://images.pexels.com/photos/35103884/pexels-photo-35103884.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 59);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (61, 'waxing', 'Brazilian / Hollywood Wax', '巴西 / 好莱坞脱毛', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 50, 40, 'https://images.pexels.com/photos/15764070/pexels-photo-15764070.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 60);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (62, 'waxing', 'Full Body Waxing', '全身蜜蜡', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 199, 120, 'https://images.pexels.com/photos/6763116/pexels-photo-6763116.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 61);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (63, 'waxing', 'Sugaring — Full Legs', '糖蜡全腿', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', '温和硬蜡、糖蜡与专业线面，肌肤光滑少泛红。', 50, 50, 'https://images.pexels.com/photos/5563665/pexels-photo-5563665.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 62);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (64, 'facials', 'Deep Cleansing Facial', '经典深层清洁面部', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 50, 60, 'https://images.pexels.com/photos/12115040/pexels-photo-12115040.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 63);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (65, 'facials', 'HydraFacial Signature', 'HydraFacial 水光标准版', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 100, 60, 'https://images.pexels.com/photos/7581075/pexels-photo-7581075.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, true, 64);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (66, 'facials', 'HydraFacial Platinum', 'HydraFacial 铂金版', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 150, 90, 'https://images.pexels.com/photos/37229301/pexels-photo-37229301.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 65);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (68, 'facials', 'Oxygen Infusion Facial', '氧气注氧面部护理', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 100, 75, 'https://images.pexels.com/photos/37229299/pexels-photo-37229299.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 67);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (69, 'facials', 'Anti-Ageing Collagen Facial', '抗衰胶原面部护理', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 100, 75, 'https://images.pexels.com/photos/11898946/pexels-photo-11898946.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 68);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (70, 'facials', 'Chemical Peel', '果酸焕肤', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 80, 45, 'https://images.pexels.com/photos/8406612/pexels-photo-8406612.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 69);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (71, 'facials', 'Microneedling', '微针', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 150, 75, 'https://images.pexels.com/photos/34734905/pexels-photo-34734905.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 70);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (72, 'facials', 'Dermaplaning', '刀片去角质', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 60, 45, 'https://images.pexels.com/photos/37240340/pexels-photo-37240340.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 71);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (22, 'treatments', 'Brazilian Blowout', '巴西柔顺护理', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 180, 180, 'https://images.pexels.com/photos/6144281/pexels-photo-6144281.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 21);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (44, 'lashes', 'Classic Lash Extensions', '经典睫毛嫁接', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 50, 120, 'https://images.pexels.com/photos/8554941/pexels-photo-8554941.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 43);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (67, 'facials', '24K Gold Facial', '24K 黄金面部护理', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 100, 75, 'https://images.pexels.com/photos/37229309/pexels-photo-37229309.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 66);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (73, 'facials', 'LED Light Therapy (Add-on)', 'LED 光疗（加购）', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', '以效果为导向，采用 HydraFacial、Dr. Renaud 等专业疗程。', 30, 20, 'https://images.pexels.com/photos/12932911/pexels-photo-12932911.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 72);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (110, 'treatments', 'Rebonding', '离子拉直', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 150, 180, 'https://images.pexels.com/photos/6503332/pexels-photo-6503332.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 500);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (74, 'aesthetics', 'Botox Anti-Wrinkle — 1 Area', '肉毒素除皱（1个部位）', 'Performed by DHA-licensed doctors & nurses at our partner medical clinics. Consultation included.', '由迪拜卫生局（DHA）持证医生与护士在合作诊所操作，含面诊。', 350, 30, 'https://images.pexels.com/photos/7581590/pexels-photo-7581590.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, true, 73);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (75, 'aesthetics', 'Botox Anti-Wrinkle — 3 Areas', '肉毒素除皱（3个部位）', 'Performed by DHA-licensed doctors & nurses at our partner medical clinics. Consultation included.', '由迪拜卫生局（DHA）持证医生与护士在合作诊所操作，含面诊。', 750, 45, 'https://images.pexels.com/photos/4586711/pexels-photo-4586711.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 74);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (76, 'aesthetics', 'Lip Filler (1 ml)', '玻尿酸丰唇（1ml）', 'Performed by DHA-licensed doctors & nurses at our partner medical clinics. Consultation included.', '由迪拜卫生局（DHA）持证医生与护士在合作诊所操作，含面诊。', 699, 45, 'https://images.pexels.com/photos/4586708/pexels-photo-4586708.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 75);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (77, 'aesthetics', 'Profhilo Skin Booster', 'Profhilo 双效透明质酸', 'Performed by DHA-licensed doctors & nurses at our partner medical clinics. Consultation included.', '由迪拜卫生局（DHA）持证医生与护士在合作诊所操作，含面诊。', 899, 45, 'https://images.pexels.com/photos/29648624/pexels-photo-29648624.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 76);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (78, 'aesthetics', 'Laser Hair Removal — Full Body', '全身激光脱毛', 'Performed by DHA-licensed doctors & nurses at our partner medical clinics. Consultation included.', '由迪拜卫生局（DHA）持证医生与护士在合作诊所操作，含面诊。', 199, 90, 'https://images.pexels.com/photos/34297957/pexels-photo-34297957.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 77);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (79, 'aesthetics', 'Laser Hair Removal — Underarms', '腋下激光脱毛', 'Performed by DHA-licensed doctors & nurses at our partner medical clinics. Consultation included.', '由迪拜卫生局（DHA）持证医生与护士在合作诊所操作，含面诊。', 30, 20, 'https://images.pexels.com/photos/30809947/pexels-photo-30809947.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 78);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (80, 'aesthetics', 'Laser Hair Removal — Full Legs', '全腿激光脱毛', 'Performed by DHA-licensed doctors & nurses at our partner medical clinics. Consultation included.', '由迪拜卫生局（DHA）持证医生与护士在合作诊所操作，含面诊。', 99, 45, 'https://images.pexels.com/photos/7446678/pexels-photo-7446678.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 79);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (81, 'spa', 'Swedish Massage (60 min)', '瑞典按摩（60分钟）', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 100, 60, 'https://images.pexels.com/photos/6628658/pexels-photo-6628658.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 80);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (82, 'spa', 'Deep Tissue Massage (60 min)', '深层组织按摩（60分钟）', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 120, 60, 'https://images.pexels.com/photos/4599377/pexels-photo-4599377.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 81);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (83, 'spa', 'Hot Stone Massage (75 min)', '热石按摩（75分钟）', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 150, 75, 'https://images.pexels.com/photos/3865792/pexels-photo-3865792.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 82);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (84, 'spa', 'Aromatherapy Massage (60 min)', '芳香精油按摩（60分钟）', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 100, 60, 'https://images.pexels.com/photos/6628599/pexels-photo-6628599.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 83);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (85, 'spa', 'Lymphatic Drainage Massage', '淋巴排毒按摩', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 120, 60, 'https://images.pexels.com/photos/6628614/pexels-photo-6628614.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 84);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (86, 'spa', 'Prenatal Massage', '孕妇按摩', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 120, 60, 'https://images.pexels.com/photos/6628644/pexels-photo-6628644.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 85);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (87, 'spa', 'Head, Neck & Shoulder Massage', '头颈肩按摩', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 30, 30, 'https://images.pexels.com/photos/9146372/pexels-photo-9146372.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 86);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (89, 'spa', 'Classic Moroccan Bath', '经典摩洛哥浴', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 80, 60, 'https://images.pexels.com/photos/5888099/pexels-photo-5888099.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, true, 88);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (90, 'spa', 'Royal Moroccan Bath', '皇家摩洛哥浴', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 120, 90, 'https://images.pexels.com/photos/5888078/pexels-photo-5888078.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 89);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (1, 'hair', 'Wash & Blow Dry — Short', '洗发 + 吹造型（短发）', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 40, 45, 'https://images.pexels.com/photos/14615063/pexels-photo-14615063.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 0);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (2, 'hair', 'Wash & Blow Dry — Long', '洗发 + 吹造型（长发）', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 50, 60, 'https://images.pexels.com/photos/10028673/pexels-photo-10028673.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 1);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (17, 'treatments', 'Keratin Treatment — Short Hair', '角蛋白直发护理（短发）', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 150, 150, 'https://images.pexels.com/photos/6503332/pexels-photo-6503332.jpeg?auto=compress&cs=tinysrgb&w=800', false, true, true, 16);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (24, 'treatments', 'Cysteine Smoothing (Formaldehyde-free)', '半胱氨酸顺滑（无甲醛）', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 180, 180, 'https://images.pexels.com/photos/7195800/pexels-photo-7195800.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 23);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (25, 'treatments', 'Olaplex Bond Repair', 'Olaplex 结构修复', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 50, 45, 'https://images.pexels.com/photos/3993290/pexels-photo-3993290.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 24);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (29, 'treatments', 'Scalp Detox Treatment', '头皮排毒护理', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 40, 60, 'https://images.pexels.com/photos/3992856/pexels-photo-3992856.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 28);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (91, 'spa', 'Body Scrub & Wrap', '身体磨砂 + 裹敷', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 60, 60, 'https://images.pexels.com/photos/5938217/pexels-photo-5938217.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 90);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (92, 'makeup', 'Soft Glam / Day Makeup', '日常柔光妆', 'Long-wear, camera-ready makeup with Charlotte Tilbury, Dior & Huda Beauty.', '持妆上镜，使用 Charlotte Tilbury、Dior、Huda Beauty。', 50, 60, 'https://images.pexels.com/photos/15530661/pexels-photo-15530661.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 91);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (93, 'makeup', 'Full Glam / Evening Makeup', '晚宴全妆', 'Long-wear, camera-ready makeup with Charlotte Tilbury, Dior & Huda Beauty.', '持妆上镜，使用 Charlotte Tilbury、Dior、Huda Beauty。', 100, 75, 'https://images.pexels.com/photos/35538643/pexels-photo-35538643.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 92);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (94, 'makeup', 'Makeup + Hairstyling', '化妆 + 发型', 'Long-wear, camera-ready makeup with Charlotte Tilbury, Dior & Huda Beauty.', '持妆上镜，使用 Charlotte Tilbury、Dior、Huda Beauty。', 100, 120, 'https://images.pexels.com/photos/19345732/pexels-photo-19345732.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 93);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (95, 'makeup', 'Bridal Makeup & Hair', '新娘妆发', 'Long-wear, camera-ready makeup with Charlotte Tilbury, Dior & Huda Beauty.', '持妆上镜，使用 Charlotte Tilbury、Dior、Huda Beauty。', 350, 180, 'https://images.pexels.com/photos/37710473/pexels-photo-37710473.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 94);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (96, 'makeup', 'Bridesmaid / Guest Glam', '伴娘 / 宾客妆', 'Long-wear, camera-ready makeup with Charlotte Tilbury, Dior & Huda Beauty.', '持妆上镜，使用 Charlotte Tilbury、Dior、Huda Beauty。', 100, 90, 'https://images.pexels.com/photos/15416958/pexels-photo-15416958.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 95);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (97, 'makeup', 'Strip Lashes Add-on', '假睫毛加购', 'Long-wear, camera-ready makeup with Charlotte Tilbury, Dior & Huda Beauty.', '持妆上镜，使用 Charlotte Tilbury、Dior、Huda Beauty。', 15, 10, 'https://images.pexels.com/photos/7298696/pexels-photo-7298696.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 96);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (98, 'henna', 'Henna — One Hand (Simple)', '单手海娜（简约）', '100% natural organic henna, Khaleeji, Indian and Moroccan designs.', '100% 天然有机海娜，海湾、印度与摩洛哥风格图案。', 20, 20, 'https://images.pexels.com/photos/2659721/pexels-photo-2659721.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 97);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (99, 'henna', 'Henna — Both Hands Full', '双手全海娜', '100% natural organic henna, Khaleeji, Indian and Moroccan designs.', '100% 天然有机海娜，海湾、印度与摩洛哥风格图案。', 50, 60, 'https://images.pexels.com/photos/12872530/pexels-photo-12872530.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 98);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (100, 'henna', 'Henna — Feet', '足部海娜', '100% natural organic henna, Khaleeji, Indian and Moroccan designs.', '100% 天然有机海娜，海湾、印度与摩洛哥风格图案。', 30, 30, 'https://images.pexels.com/photos/12899814/pexels-photo-12899814.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 99);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (101, 'henna', 'Bridal Henna', '新娘海娜', '100% natural organic henna, Khaleeji, Indian and Moroccan designs.', '100% 天然有机海娜，海湾、印度与摩洛哥风格图案。', 150, 180, 'https://images.pexels.com/photos/20038979/pexels-photo-20038979.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 100);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (102, 'packages', 'Bridal Glow Package', '新娘焕彩套餐', 'Curated rituals combining our signature services at a special package price.', '精选招牌项目组合，享受套餐优惠价格。', 499, 360, 'https://images.pexels.com/photos/20181205/pexels-photo-20181205.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 101);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (103, 'packages', 'Pamper Day Package', '宠爱日套餐', 'Curated rituals combining our signature services at a special package price.', '精选招牌项目组合，享受套餐优惠价格。', 199, 240, 'https://images.pexels.com/photos/37229309/pexels-photo-37229309.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 102);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (104, 'packages', 'Mother & Daughter Mani-Pedi', '母女手足套餐', 'Curated rituals combining our signature services at a special package price.', '精选招牌项目组合，享受套餐优惠价格。', 149, 120, 'https://images.pexels.com/photos/3997390/pexels-photo-3997390.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 103);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (105, 'packages', 'Pre-Event Express (Blow Dry + Gel Mani)', '派对快捷套餐（吹发 + 凝胶美甲）', 'Curated rituals combining our signature services at a special package price.', '精选招牌项目组合，享受套餐优惠价格。', 79, 90, 'https://images.pexels.com/photos/10028673/pexels-photo-10028673.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 104);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (49, 'lashes', 'Lash Lift & Tint', '睫毛翘睫 + 染色', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', '医用级胶水与高级丝绒睫毛，按眼型设计。', 50, 60, 'https://images.pexels.com/photos/3724431/pexels-photo-3724431.jpeg?auto=compress&cs=tinysrgb&w=800', true, true, true, 48);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (88, 'spa', 'Foot Reflexology', '足底反射按摩', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', '有机精油修复疗程，传统摩洛哥黑皂与 kessa 去角质。', 40, 45, 'https://images.pexels.com/photos/9146381/pexels-photo-9146381.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 87);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (106, 'hair', 'Basic Hair Cut', '基础剪发', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 40, 30, 'https://images.pexels.com/photos/7755251/pexels-photo-7755251.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 500);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (107, 'hair', 'Bob Cut', '波波头', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 40, 35, 'https://images.pexels.com/photos/3993467/pexels-photo-3993467.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 500);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (108, 'hair', 'Layer Cut', '层次剪', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', '资深发型师精剪与持久亮泽吹造型，使用卡诗与摩洛哥油产品。', 50, 40, 'https://images.pexels.com/photos/696285/pexels-photo-696285.jpeg?auto=compress&cs=tinysrgb&w=800', true, false, true, 500);
INSERT INTO public.services (id, category, name_en, name_zh, desc_en, desc_zh, price, duration, image, home, popular, active, sort) VALUES (109, 'treatments', 'Protein Treatment', '蛋白护理', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', '顺滑无毛躁效果长达5个月，无甲醛配方，按发长计价。', 200, 120, 'https://images.pexels.com/photos/10416604/pexels-photo-10416604.jpeg?auto=compress&cs=tinysrgb&w=800', false, false, true, 500);


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: settings; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.settings (key, value) VALUES ('vapid_public', 'BPlprobIDS1MNPmt1Dl3JuiPj758S41RFS9i9okEKk9rf6nYsjoQbYdOWYs52eZ26OCXo_blehMLr_DfvwdcYjU');
INSERT INTO public.settings (key, value) VALUES ('vapid_private', 'CFu2nBU5NbDCE7iEfgoovlGpL4oWpDS88f_8ZgNgthc');
INSERT INTO public.settings (key, value) VALUES ('commission_default', '20');
INSERT INTO public.settings (key, value) VALUES ('staff_commission', '30');
INSERT INTO public.settings (key, value) VALUES ('home_fee', '50');
INSERT INTO public.settings (key, value) VALUES ('vat', '5');
INSERT INTO public.settings (key, value) VALUES ('min_home_order', '150');
INSERT INTO public.settings (key, value) VALUES ('free_home_over', '300');
INSERT INTO public.settings (key, value) VALUES ('platform_whatsapp', '+971501110001');
INSERT INTO public.settings (key, value) VALUES ('cfg_version', '4');


--
-- Data for Name: stock_movements; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.stock_movements (id, item_id, type, qty, note, user_id, booking_code, created_at, method, evidence) VALUES (1, 1, 'in', 30, 'PO-2041 from supplier', 1, '', '2026-11-25 08:00:00', 'manual', '');
INSERT INTO public.stock_movements (id, item_id, type, qty, note, user_id, booking_code, created_at, method, evidence) VALUES (2, 1, 'out', 6, 'Transfer to Flagship', 1, '', '2026-11-29 08:00:00', 'manual', '');
INSERT INTO public.stock_movements (id, item_id, type, qty, note, user_id, booking_code, created_at, method, evidence) VALUES (3, 6, 'in', 100, 'OPI quarterly order', 1, '', '2026-11-27 08:00:00', 'manual', '');
INSERT INTO public.stock_movements (id, item_id, type, qty, note, user_id, booking_code, created_at, method, evidence) VALUES (4, 10, 'out', 4, 'Used — lash services', 12, '', '2026-12-03 08:00:00', 'manual', '');
INSERT INTO public.stock_movements (id, item_id, type, qty, note, user_id, booking_code, created_at, method, evidence) VALUES (5, 17, 'out', 2, 'Hammam', 10, '', '2026-12-04 08:00:00', 'manual', '');


--
-- Data for Name: stock_requests; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: translations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a4fba6976adf4c2940eccf8668dc425ee8b90f1b', 'ar', 'Book now', 'احجز الآن', '2026-12-05 15:25:12.306342');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d17edb1924c858e6660bad3255387d619d1a90f9', 'ar', 'Hands you can trust', 'الأيدي التي يمكنك الوثوق بها', '2026-12-05 15:25:12.306342');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:89d4ed3abec1cbe7ed4b07628e0d1fc6884a3385', 'ar', 'Two ways to glow', 'طريقتان للتوهج', '2026-12-05 15:25:12.306342');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:cdd446951c746d71b53aff4995b016c9ef220a2c', 'ar', 'AED 120', '120 درهم', '2026-12-05 15:25:12.306342');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5cbd584046863bc7b753e57e8681a98a87f36f0f', 'ar', 'Services', 'خدمات', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9b415925e5c5e34c8e570d37fbca7c15623b2a9c', 'ar', 'Home Service', 'خدمة منزلية', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ef2530b1f19173a14814bf2b584001b1ec135d0c', 'ar', 'Salons & Artists', 'الصالونات والفنانين', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:53bc9670e7230f766538a396ed6acc93c09e9067', 'ar', 'Membership', 'عضوية', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:43c94306c1e776d095fb02b8aab9d14b6ac87d8a', 'ar', 'Offers', 'العروض', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ada2e9e96fa9ce85430225b412068b5b62b79800', 'ar', 'Sign in', 'تسجيل الدخول', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:97e51c52c1e955317539478ab32bd57104a83e23', 'ar', 'Ladies salon · Dubai', 'صالون للسيدات · دبي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c512f503f9524be3fdc0ef0f9cf920ea15d36153', 'ar', 'Dubai''s Most Coveted Ladies Salon', 'صالون السيدات الأكثر رواجاً في دبي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:530c4b8d89a4f01fbc188dd46ed1f3b47d76461a', 'ar', 'Hair, nails, lashes & skin — in our salons or the comfort of your villa.', 'الشعر والأظافر والرموش والبشرة - في صالوناتنا أو في الفيلا الخاصة بك.', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4827ea22716a74aaf8bbe499fc314bb93f73c65e', 'ar', 'Discover', 'يكتشف', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b96fe4ab56396506dbad3b90fe85fef8620fddec', 'ar', 'Menu & prices', 'القائمة والأسعار', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7b2c6e04fe9dbd399e6a1f2c83d85c5fda5a3de5', 'ar', 'reviews', 'المراجعات', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5b9abe424bb77cda9d16a5ec2b67900cb0407886', 'ar', 'DHA-licensed · female artists', 'مرخصة من هيئة الصحة بدبي · الفنانات', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a629b596aae50fd56b52ec308893aec5b8299326', 'ar', 'artists on duty now', 'الفنانين في الخدمة الآن', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:567bfc4dad37a671f5c913a3840b4f7dbe2f6633', 'ar', 'Up next', 'التالي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:92e7494575b53af8a11f7d5d9a8f8f08aa12cc8c', 'ar', 'Keratin & Hair Botox Rituals', 'طقوس الكيراتين وبوتوكس الشعر', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:23c859f4f777dc72aa029df6686fccf5faec11cf', 'ar', 'Treatment', 'علاج', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6ee0b585497f097f4cca19f12eea454b87575909', 'ar', 'All treatments', 'جميع العلاجات', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b1e88daff057cd2bcbea2463c68d6004f17c48d4', 'ar', 'In salon', 'في الصالون', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c3d7effb25f5eba7054748e636deffa18f8b427a', 'ar', 'At home', 'في البيت', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:769bb19e615b7f8e2809e5882e2d05a18f57a531', 'ar', 'When', 'متى', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:24345a14377fd821d3932f4e82f6431640955b0b', 'ar', 'Today', 'اليوم', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8bfdae52196fd1135b18848e95416dfb579f384d', 'ar', 'Check availability', 'تحقق من التوفر', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9441edec7142bbb6983b4e88a054e83428bde6ad', 'ar', 'Browse by category', 'تصفح حسب الفئة', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2f473c347f6a13c93425e0595e43805c73adca88', 'ar', 'Full menu', 'القائمة الكاملة', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:dedba7bb589d17a5ad0e9b92efdf93864ad5b066', 'ar', 'Hair Styling & Cuts', 'تصفيف الشعر وقصاته', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:0b1e95cfd9775191a7224d0a218ae79187e80c1d', 'ar', 'from', 'من', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:843df0daae208a7055af393556f0c2241e7d88a1', 'ar', 'Hair Colour', 'لون الشعر', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7d03a14975bc8c97b4f263a722c85351bd8c3d69', 'ar', 'Keratin & Hair Botox', 'الكيراتين وبوتوكس الشعر', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6cfe9d33c0aace43c595adb4a8dbbce454527af5', 'ar', 'Nails', 'الأظافر', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7c71cccd089a8f7ac31c724b66a50002f1e1cbaa', 'ar', 'Lashes & Brows', 'الرموش والحواجب', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8371fe45d70f0efcba871811cead74132e07d373', 'ar', 'Threading & Waxing', 'الخيوط والتشميع', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e30baf43fe83d1b555064adf22a623f4648ee6f8', 'ar', 'Facials & Skin', 'الوجه والبشرة', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4f3d0f5668b61203c5c60a2728780c5731f3cc28', 'ar', 'Aesthetics & Laser', 'التجميل والليزر', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b25caee7cd06b507804dc9292a3baa3ab77daa07', 'ar', 'Massage & Moroccan Bath', 'مساج وحمام مغربي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:21c25b0a0b681ed8a178cdb6c052733e624edd10', 'ar', 'Makeup', 'ماكياج', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:77882d4c70b080fd3752377ef000036b6ec8b2a5', 'ar', 'Henna', 'الحناء', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b62c800f359f1faf612611584fd8d6553f6e73e3', 'ar', 'Bridal & Packages', 'حفلات الزفاف والباقات', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:164be6e8ed54192c1ee3f34c90515c9e69a4847e', 'ar', 'In our salons, or in your home', 'في صالوناتنا أو في منزلك', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:71b44607db38b15fab944a64203a9bf13daed8c5', 'ar', 'Salons & artists', 'صالونات وفنانين', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fe1e707ba6ab0acc07ae614c410a5dc61301ffcd', 'ar', 'Private suites above the Boulevard', 'أجنحة خاصة فوق البوليفارد', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b5203ff538f2e454f908944760c19cac3c0e204a', 'ar', 'Our flagship and hand-picked partner salons — hammam, colour bar, nail lounge and VIP suites with Burj Khalifa views.', 'صالوناتنا الشريكة الرائدة والمختارة بعناية - الحمام التقليدي وبار الألوان وصالة العناية بالأظافر وأجنحة كبار الشخصيات المطلة على برج خليفة.', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6a96b05e6436617119f238e91d33c0dd2e1d4876', 'ar', 'salons', 'صالونات', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:dc99d80c32a0e38ac69b64d2f3f8e92b29a4dabf', 'ar', 'on duty now', 'في الخدمة الآن', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a8095c1c2c09e0c70b748669b0bb7b0475c69840', 'ar', 'open daily', 'مفتوح يوميا', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:252c468092ac4f412ec91f48d7a56b0b6471c991', 'ar', 'Complimentary valet & Arabic coffee', 'خدمة صف السيارات مجانًا والقهوة العربية', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b01bbae23fed200b864e62a6164c923a06319bcf', 'ar', 'Female-only floors & private suites', 'طوابق وأجنحة خاصة للنساء فقط', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5e87bf605cb5e407460ac7fa8ab1d2b7b2da60f6', 'ar', 'Walk-ins welcome for blow-dry & nails', 'نرحب بالزيارات الإضافية لتجفيف الأظافر وتجفيفها', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:1d3b28547000bcf12a8eda505f69f44802fd7e55', 'ar', 'Book in salon', 'احجز في الصالون', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3c6b90c8b994d18d3c51428e3fac182292867fb4', 'ar', 'The salon comes to you', 'الصالون يأتي إليك', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ce1cbaf0afa3a1c50da1620e708b923d6114fc0b', 'ar', 'Certified female artists arrive with sterilised kits and professional lighting — villas, apartments and hotel suites.', 'تصل الفنانات المعتمدات بمعدات معقمة وإضاءة احترافية - فيلات وشقق وأجنحة فندقية.', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:70391ebb4c5ee36ef499d2544bde3b3c2788efef', 'ar', 'communities', 'المجتمعات', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a9ce6fd18530cba671f0fb8566de024df99c804d', 'ar', 'next slot today', 'الفتحة التالية اليوم', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6274032f7538abe168bd5ef6b7aedd05d57e4f6b', 'ar', 'fee over AED 600', 'الرسوم أكثر من 600 درهم', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6c642a3b329b371341a000b862d478cf94ed7b06', 'ar', 'Live tracking: departed → arrived → done', 'التتبع المباشر: غادر → وصل → تم', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5675476117517aead0e3c010d60b5c7306751e4d', 'ar', 'Card, Apple Pay, cash or member card', 'البطاقة أو Apple Pay أو نقدًا أو بطاقة العضو', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3b46a990b27a1cf364af16c10a3f8a3b0cd14d08', 'ar', 'Same-day slots 8:00 – midnight', 'فتحات في نفس اليوم 8:00 - منتصف الليل', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fd2734b58ab27580f4144512a92d11b28afa7c03', 'ar', 'Book a home visit', 'حجز زيارة منزلية', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:0684ac521d7ae196c30c441c5775d2c9dc9f21ce', 'ar', 'Bridal Atelier', 'مشغل العرائس', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e53bbf15c4d86f11faa3ca6aa51e7da67903f062', 'ar', 'Makeup, hair & henna · from AED 3,500', 'مكياج وشعر وحناء · ابتداءً من 3500 درهم', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:921d2ad18c131533493e877dc4c76eb9ce5a3147', 'ar', 'Moroccan Bath', 'حمام مغربي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fb678c443932b5fb640776b7bca614653624042a', 'ar', 'Hammam rituals · from AED 350', 'طقوس الحمام · ابتداءً من 350 درهماً', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d43032018eb0387d94ee0de014357d9c08e3ac10', 'ar', 'Gift a value card', 'إهداء بطاقة قيمة', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f80c0bf70e57e9eee84affcb352989453f66ad6b', 'ar', 'Up to +15% bonus credit', 'رصيد إضافي يصل إلى +15%', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a425a22e6dda71fafc328b0ebf8634c52529cf18', 'ar', 'Trending this week', 'تتجه هذا الأسبوع', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:1ddf86e6282ab28ecaed082ece01d3c5e40b72aa', 'ar', 'What Dubai is booking', 'ما تحجزه دبي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:47ae938da1fdd2c4e86f42f2638f41d058a30ad8', 'ar', 'Keratin, hair botox, Russian manicure, HydraFacial and more — real Dubai prices in AED.', 'الكيراتين، بوتوكس الشعر، المانيكير الروسي، الهيدرافيشل والمزيد - الأسعار الحقيقية في دبي بالدرهم الإماراتي.', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8a12d5626fe3d27c977e6f2ac507d431da743030', 'ar', 'Trending', 'تتجه', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e5be3c10962e60da1298567c685935c8b0b9c2f7', 'ar', 'Hair', 'شعر', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:09e97d7c1aef0275f08de059997001e0e2f2cbcb', 'ar', 'Skin & Spa', 'الجلد والسبا', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5b33aab38aa970cde5337425f763c53760331d57', 'ar', 'Makeup & Henna', 'مكياج وحناء', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:70f8bb9a8a5393ef080507a89e4b98d139000d65', 'ar', 'Home', 'بيت', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:44524b98aa7cb295c63c0e6a657959964ecfe623', 'ar', 'Wash & Blow Dry — Short', 'غسل وتجفيف – قصير', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b6c935d4f3c7b220fa038613a1f9c1b56b255a86', 'ar', 'min', 'دقيقة', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:dba6b287c115e7bddc7c83383e13c3f29a5b6f19', 'ar', 'Women''s Haircut & Blow Dry', 'قص الشعر والسشوار للنساء', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:43fe2df5a8407d5213519c1c2e5a0766e3cfaef4', 'ar', 'Balayage', 'بالاياج', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:589dc663352753c56538568b87719c2500bc74b9', 'ar', 'Keratin Treatment — Short Hair', 'علاج الكيراتين – الشعر القصير', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3c8379f9dd117c20ae55c53e4f87903321df67cf', 'ar', 'Keratin Treatment — Medium Hair', 'علاج الكيراتين – الشعر المتوسط', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:59431cb29d5c385a93e8e86bf9bf360f2df92458', 'ar', '105 treatments · prices in AED, excl. 5% VAT', '105 علاجات · الأسعار بالدرهم الإماراتي، باستثناء. 5% ضريبة القيمة المضافة', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:68241aeb9b7d7827c4c2b69acbcdec36d794dd3a', 'ar', 'Explore the full menu', 'استكشف القائمة الكاملة', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d8da84f07cff538607044201cc41be77751f0ef9', 'ar', 'Meet the artists', 'تعرف على الفنانين', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:71c73af74a47d5671110a5c7029880b5dcca1d4a', 'ar', 'All artists', 'جميع الفنانين', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9f720b0fd3e36c6db11236048a9246e3fde07073', 'ar', 'On duty', 'في الخدمة', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f786f5eacc79f488dd9afdb7d63e8352dc1e0323', 'ar', 'Senior Hair Stylist', 'مصفف شعر كبير', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:1866bc97cd804cc25ee615f70ced7573871a33aa', 'ar', 'Nail Artist', 'فنان الأظافر', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fd2e06b0101e2852b12223f2b95b47e1043735e8', 'ar', 'Lash & Brow Artist', 'فنان الرموش والحواجب', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:850051e370524013e0bce701dddc0999c6a2d488', 'ar', 'Makeup & Henna Artist', 'فنانة مكياج وحناء', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:65b14e8450257ab04a7031896188ccf9f2b62c6d', 'ar', 'Spa & Hammam Therapist', 'معالج سبا وحمام', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2eed73a304cffe0c7aa298c1282e1d88e928e6dd', 'ar', 'Colour Specialist', 'أخصائي الألوان', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f8bdbc14cb157f73665115b24d28dd9c2631c0ac', 'ar', 'Keratin Expert', 'خبير الكيراتين', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3bfc2b8b7da55872575df35723f2db621ac086a0', 'ar', 'Skin Therapist', 'معالج الجلد', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a5a7ab6792630d3271496ee7fcfc82f902c27eed', 'ar', 'Lash Technician', 'فني لاش', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:897b531e0294d77dd64461296bff05cf31462263', 'ar', 'Nail & Wax Specialist', 'أخصائية الأظافر والشمع', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f2982ad8ae207c71d651fb2ccfa833bd620da598', 'ar', 'Lumière Privé', 'لوميير بريفيه', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8d090cef6fb8b5c421a248d1622b608108b2692a', 'ar', 'Membership that rewards beauty', 'العضوية التي تكافئ الجمال', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:58eef4955467f4f7448bfe9cee68c932e7972faf', 'ar', 'Earn a point for every dirham, rise through four tiers automatically and unlock up to 15% off, free home visits and a personal concierge.', 'اكسب نقطة مقابل كل درهم، وارتق إلى المستويات الأربعة تلقائيًا واحصل على خصم يصل إلى 15%، وزيارات منزلية مجانية وخدمة كونسيرج شخصية.', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:95efc3dba5d5cb632a0d498261c890a339e0a979', 'ar', '1 pt / AED', '1 قرش / درهم', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ff596ff1b7f6497021363e3bb982edd22d245d9d', 'ar', '4 tiers, auto-upgrade', '4 مستويات، الترقية التلقائية', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:cb9c8be0601996ce1c650f0f750ec34505535398', 'ar', '+15% credit', '+15% رصيد', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:52e9a4b348e8923cbac7fe07af8d2f02dd155efe', 'ar', 'on AED 5,000 cards', 'على بطاقات بقيمة 5000 درهم', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a82d43590073a6a4411cd526a1b72a3877a92d24', 'ar', 'Birthday gift', 'هدية عيد ميلاد', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b0012929a5ab301c30888f7d05cb900fc5ddce51', 'ar', 'every year', 'كل عام', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:155d6851bb142572252e33668631f47f21988c1c', 'ar', 'This month · tap to copy', 'هذا الشهر · انقر للنسخ', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c4bd9604ef4a9d77012919972e8df5466ece8f7f', 'ar', '15% off first visit', 'خصم 15% على الزيارة الأولى', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4e018f47c4eb19e8e33c93835493d22ac53fea6b', 'ar', 'AED 100 off home > 600', 'خصم 100 درهم على المنزل > 600', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d905c01e420078406e787235e500120450c1d924', 'ar', 'Join free · get AED 50', 'انضم مجاناً · احصل على 50 درهماً', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e1d4cfa7ee2790fd66af3b75e66e1365a2b36292', 'ar', 'Compare tiers', 'قارن الطبقات', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a1df518883ed5c6d9cde0186c8c52542abfcf931', 'ar', 'PRIVÉ MEMBER', 'عضو خاص', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8697f432058b914ba2b20c5bd6f0678548126e21', 'ar', 'Silver', 'فضي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c57604db5869f60539c66f7caa4809f27133d314', 'ar', 'Gold', 'ذهب', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c93fa0a5953ea725bfad3d51caa53e0abd992fd2', 'ar', 'Platinum', 'البلاتين', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b406fb57b29fc76f71864fbb37f0238045f84d9d', 'ar', 'Black', 'أسود', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ff70a484af71ca462b2c9388884da553fb4ab9db', 'ar', 'Kind words', 'الكلمات الطيبة', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:95f3fc422a2940aa589d5cb055451207f41c4838', 'ar', 'Loved by Dubai''s most discerning', 'محبوب من قبل الأشخاص الأكثر تميزًا في دبي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5529a1e73d2849557961b461f0598e84b58a9aee', 'ar', '2,400+ verified reviews', '2,400+ مراجعة تم التحقق منها', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:03938b08e894bfafabbbe775c0ca3b0e3fbf1184', 'ar', 'rebook', 'إعادة كتاب', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4f907babec1417e874452a7d214142aef0cb1556', 'ar', 'avg. reply', 'متوسط رد', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:38211f76ef7ed1b1b098d5a4cc6d9f68e5daa525', 'ar', 'hidden fees', 'رسوم خفية', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4fca329e125faf6a64e2c079eacaec8493847540', 'ar', 'Layla''s hair botox changed my life. Booked at home on a Friday and she arrived exactly on time — I could track her every step.', 'بوتوكس شعر ليلى غير حياتي. لقد حجزت في المنزل يوم الجمعة ووصلت في الوقت المحدد تمامًا - كان بإمكاني تتبعها في كل خطوة.', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:0d35e9301216434eec1865f3d88adb995bdeb0dc', 'ar', 'Dubai Marina', 'دبي مارينا', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:0e8fc676827df4894faf26f58a52bd4870d1f671', 'ar', 'Hair Botox · at home', 'بوتوكس الشعر · في المنزل', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c6d7fc007ac2b07836fa7afc0aab44984360fbae', 'ar', 'Professional brands we use', 'العلامات التجارية المهنية التي نستخدمها', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:79fc372dc790a02672ccdc2d8778777190f35cf9', 'ar', 'Good to know', 'من الجيد أن نعرف', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:40567a5d8415e870e4c581d0795e40d5faf29527', 'ar', 'Questions, answered', 'أسئلة، أجاب', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3799f3829d632f7ef773632592e14aef2f925a98', 'ar', 'How does home service work?', 'كيف تعمل الخدمة المنزلية؟', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f6a6823b8e616600ef2cc4a570372d64a0bbc5fb', 'ar', 'Choose ''At home'', pick your treatments, artist and time. You''ll get notifications when your artist departs, arrives and starts. A AED 50 visit fee applies under AED 600.', 'اختر "في المنزل"، واختر علاجاتك والفنان والوقت. ستتلقى إشعارات عند مغادرة الفنان الخاص بك ووصوله وبدء العمل. تنطبق رسوم زيارة بقيمة 50 درهمًا إماراتيًا على أقل من 600 درهم إماراتي.', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9688c73c2b7d1a879461efcbcc1f8454bcddf376', 'ar', 'Are all artists female?', 'هل كل الفنانين إناث؟', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fc4ea2f74dc32884496f25157bf97c2934874dc4', 'ar', 'Keratin or hair botox — which is right for me?', 'الكيراتين أم بوتوكس الشعر – أيهما مناسب لي؟', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5db825bfa72ff1d0eb39acc7623a7ce11739c2e1', 'ar', 'Which payment methods do you accept?', 'ما هي طرق الدفع التي تقبلونها؟', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9b6b7f4b93deba40771a8005617eb61e403be088', 'ar', 'Can I cancel or reschedule?', 'هل يمكنني الإلغاء أو إعادة الجدولة؟', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c99f84bf37612b9bcb79c83e04b78ff5541bce73', 'ar', 'Lumière partners', 'شركاء لوميير', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6aa5de686eb7e752a6016ae566806399cf4ee45e', 'ar', 'Own a salon or work freelance?', 'تملك صالون أو تعمل لحسابك الخاص؟', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:405b87416cc1af504e6029380fb5c1c5395c4861', 'ar', 'Get bookings, manage your team, commission and stock — all in one dashboard.', 'احصل على الحجوزات، وقم بإدارة فريقك والعمولة والمخزون — كل ذلك في لوحة تحكم واحدة.', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e61438e10d025fe73a79cb27d18f3eccff3b391c', 'ar', 'Become a partner', 'كن شريكا', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fad376e82f2e387b3eaf51965f0368f0ce276971', 'ar', 'LUMIÈRE', 'لوميير', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f70081b4484f432bd59c546f3ea9921311168814', 'ar', 'A curated network of Dubai''s finest ladies salons and independent beauty artists — in salon or at your home.', 'شبكة منسقة من أرقى صالونات السيدات في دبي وفناني التجميل المستقلين - في الصالون أو في منزلك.', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:25398145ab1e7fe2bcae82bdd9db16095441c8d9', 'ar', 'Lumière', 'لوميير', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2584750313bb46384a01b06e8946df69fe08d5a5', 'ar', 'Home service', 'خدمة منزلية', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f4ef5f00cf6ec10778ce92800165f7cb74ae3507', 'ar', 'Member centre', 'مركز الأعضاء', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:bfbd60a5b7e9c2357736878f7c6a27cfd2970aa7', 'ar', 'Visit us', 'قم بزيارتنا', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:48fa95b9de6654aff1016e5090e299033c6edea0', 'ar', 'Boulevard Plaza Tower 1, Downtown Dubai', 'برج بوليفارد بلازا 1، وسط مدينة دبي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:0015217819ceeedee120ff1f72ff785ad3162426', 'ar', 'concierge@lumiere.ae', 'concierge@lumiere.ae', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8eacf090d7b6a204cb5d930efd31693396ef703c', 'ar', 'Daily 9:00 – 23:00 · Home service 8:00 – 24:00', 'يوميًا 9:00 – 23:00 · خدمة منزلية 8:00 – 24:00', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:abd8f8a370b015ae0f6d47cacd9c9852f454aed4', 'ar', 'Lumière Beauty Platform LLC · Dubai, UAE ·', 'Lumière Beauty Platform LLC · دبي، الإمارات العربية المتحدة ·', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c457511e0453e7a02df065efeb880ffc97f36bd2', 'ar', 'All prices in AED, VAT 5% applies', 'جميع الأسعار بالدرهم الإماراتي، تطبق ضريبة القيمة المضافة بنسبة 5%', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b336fc558722224b7ffe98607055d55f0fe52450', 'ar', 'WhatsApp', 'واتساب', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f6d249f1ecc333527c4db3d0bf522c87569f3e27', 'ar', 'Chat with our concierge', 'الدردشة مع الكونسيرج لدينا', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:57f5f5efbc5990f5230aa95359042338b856707b', 'ar', 'Menu', 'قائمة طعام', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:854efde7a1772150b6b8cf53f6970eadba34354d', 'ar', 'Slide 1', 'الشريحة 1', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f482b4218595ec81aaad5fb58b1295263aaa9129', 'ar', 'Slide 2', 'الشريحة 2', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f0da129ad42a72a1e6ce642c61c21c6f3b03a612', 'ar', 'Slide 3', 'الشريحة 3', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7391907ea2faa696243ca613f7422b981b02f912', 'ar', 'Slide 4', 'الشريحة 4', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:762479ce69b4c41ab1221cbc258b76d105d4ba23', 'ar', 'Slide 5', 'الشريحة 5', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:50f94286ba30706a19070d3ec0a0c8d34d6cf6eb', 'ar', 'Previous', 'سابق', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:bc981983e7f547dc62e19a1e383acfe00782a6d5', 'ar', 'Next', 'التالي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d61c04e80b203ef0c5609735e9867da29a30d52b', 'ar', 'Lumière · Luxury Ladies Salon & Home Beauty Dubai', 'لوميير · صالون السيدات الفاخر والتجميل المنزلي دبي', '2026-12-05 15:27:12.121345');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:caea825198897f810b5213a62e5d7c4c1dde7bed', 'ar', 'The Bridal Glow Package was flawless. Henna, makeup and hair for my whole family at our villa.', 'كانت باقة توهج الزفاف خالية من العيوب. الحناء والمكياج والشعر لعائلتي بأكملها في الفيلا الخاصة بنا.', '2026-12-05 15:27:17.368851');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:755d625894f75707c1cdfe391862e9ce671f89e3', 'ar', 'Emirates Hills', 'تلال الإمارات', '2026-12-05 15:27:17.368851');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:cea9039486ce9c95228eadba1a3275043e48f179', 'ar', 'Bridal Glow Package', 'باقة توهج الزفاف', '2026-12-05 15:27:17.368851');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:915d7dfcc609584d6248d2813a06e1261e32dc46', 'ar', 'Silk-smooth, frizz-free hair for up to 5 months — from AED 650.', 'شعر ناعم كالحرير وخالي من التجعد لمدة تصل إلى 5 أشهر – ابتداءً من 650 درهماً إماراتياً.', '2026-12-05 15:27:18.705558');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:61f2638c5aad6a2519224718ffda544b6f7c29ca', 'ar', 'Luxury Beauty, Delivered Home', 'جمال فاخر، يتم توصيله إلى المنزل', '2026-12-05 15:27:18.705558');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b4f5a2edeb5b7e0c4847aaa223f07d4e26f7d54f', 'ar', 'Finally a Russian manicure that lasts a full four weeks. The reminders and member card are so convenient.', 'وأخيرًا مانيكير روسي يدوم لمدة أربعة أسابيع كاملة. التذكيرات وبطاقة الأعضاء مريحة للغاية.', '2026-12-05 15:27:23.747496');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:441efabed835ac6fbe92c71985aa7bcb49a7ecba', 'ar', 'Business Bay', 'الخليج التجاري', '2026-12-05 15:27:23.747496');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c4e7edf89a9e610bc87179583ef9ab6b7bbe144a', 'ar', 'Russian Manicure · salon', 'منكير روسي · صالون', '2026-12-05 15:27:23.747496');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:47d77b9ebe570777401769c7d178662d29340881', 'ar', 'Certified therapists at your door across 20+ Dubai communities.', 'معالجون معتمدون يصلون إلى باب منزلك في أكثر من 20 مجتمعًا في دبي.', '2026-12-05 15:27:25.065653');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:96dfec24af06efb0a926ed8b527ffacd0572353b', 'ar', 'The Bridal Atelier', 'مشغل العرائس', '2026-12-05 15:27:25.065653');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:db8db570ca92a3746964a088988331dc5384644a', 'ar', 'Price list · AED · excl. 5% VAT', 'قائمة الأسعار · درهم · غير شامل. 5% ضريبة القيمة المضافة', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c2edfbb2d475e01d75db1ca6f6a7da2cceb26d00', 'ar', 'The Lumière Menu', 'قائمة لوميير', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b1738abe473bbf6c67cb994de1d5510bbb779c7e', 'ar', '105 treatments across 12 categories', '105 علاجات عبر 12 فئة', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6ccb60071be8f00760a3824d9f7d0fad57de789f', 'ar', 'Categories', 'فئات', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c91b7c7ce2b233f9892cd983b303a981b70223cd', 'ar', 'Home service only', 'خدمة منزلية فقط', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a0764a3113f681716d8881146c6f43828a9f6a3a', 'ar', 'Not sure what to book?', 'لست متأكدا ما الذي يجب حجزه؟', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b8d78c32a2905d942897ebfd19f46460acbb8e00', 'ar', 'Chat with our concierge for a free consultation.', 'تحدث مع الكونسيرج لدينا للحصول على استشارة مجانية.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6a72085653e4c5be8c7640c868ef787cbcf063d1', 'ar', 'All', 'الجميع', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f5ef0fc9a089f4f7e58241d473b6afb2fdb38fe1', 'ar', 'treatments', 'العلاجات', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:13e933e72cacac87ce8e19c36364423f50bda42a', 'ar', 'Blow-dry, cuts & updos', 'تجفيف بالسيشوار، وقص الشعر، وتصفيفه', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:cf9b77061f7b3126b49d50a6fa68f7ca8c26b7a3', 'ar', 'Open', 'يفتح', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2f32be1dc74166373c988ec03b0bd86f0a576919', 'ar', 'Signature', 'إمضاء', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2f643f6e3a4832acf5c278b0b879e5392cb76ffd', 'ar', 'Precision cut and glossy, long-lasting blow-dry by senior stylists using Kérastase & Moroccanoil.', 'قص دقيق ولامع، وتجفيف طويل الأمد على يد كبار المصممين باستخدام Kérastase وMoroccanoil.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f69f233005f15802770fd26fbf7ead52ec13d9e6', 'ar', 'Book', 'كتاب', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2748e328d52afe8a171d3e3fc98d4ba6722cc7cb', 'ar', 'Wash & Blow Dry — Long', 'غسل وتجفيف – طويل', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:da9fbe8b102ad31d42bd77bf16d72f58c15a5b5e', 'ar', 'Fringe / Bangs Trim', 'هامش / الانفجارات تقليم', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c655b5504c5c6f9e613273c54d88671187c411d2', 'ar', 'Hollywood Waves & Curls', 'هوليوود موجات وتجعيد الشعر', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f1eefc90f1510977ca72884eb5b380d7a8ef9383', 'ar', 'Evening Updo & Hairstyling', 'تحديث وتصفيف الشعر في المساء', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:caacf0925c7fb0b92ccde3b6eafde34a14943e8b', 'ar', 'Show all 8', 'عرض الكل 8', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:20f39b08d96650c9a129d5e6fa1e5c10e3c78549', 'ar', 'Balayage, highlights, gloss', 'Balayage، ويسلط الضوء، واللمعان', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c4ea4e901ecf00f498ee332f2ad4dfec42d87de7', 'ar', 'Root Touch-Up', 'لمس الجذر', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:238f0f2296f809f75aade5c018e46da23733c137', 'ar', 'Bespoke colour by certified colourists with Olaplex protection included and ammonia-free options.', 'لون مخصص من قبل خبراء تلوين معتمدين مع حماية Olaplex وخيارات خالية من الأمونيا.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9e70f766fd93b7bdcacf2277baf3535ce9e7c07c', 'ar', 'Full Hair Colour — Medium', 'لون شعر كامل – متوسط', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:80a7fd4e568c8ac2dda74c0a1bd932aa027ac191', 'ar', 'Full Head Highlights', 'يسلط الضوء على كامل الرأس', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:12289ba696371feafbfbaaf9f2d855ec114a6dcd', 'ar', 'Ombré / Sombré', 'أومبري / سومبري', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2cc1a1490b3b49237f7ffa82fb19fc4ba29cad8f', 'ar', 'Toner & Gloss', 'الحبر واللمعان', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:835f56a8e884776e3b899ff5de9c49251439a46d', 'ar', 'Keratin, botox, nanoplastia', 'الكيراتين، البوتوكس، النانوبلاستيا', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:68db06bf47e9ab5012e21b2d133c6fdf6de091ae', 'ar', 'Silk-smooth, frizz-free hair for up to 5 months. Formaldehyde-free formulas, priced by length.', 'شعر ناعم كالحرير وخالي من التجعد لمدة تصل إلى 5 أشهر. تركيبات خالية من الفورمالديهايد، بسعر حسب الطول.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:16156a9b872595a89ca16a32a20287b786ae528c', 'ar', 'Keratin Treatment — Long Hair', 'علاج الكيراتين – الشعر الطويل', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:00b8ac22f741b59c18cd03dfc2c33777b31bf40a', 'ar', 'Hair Botox — Short Hair', 'بوتوكس الشعر – الشعر القصير', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:016792623b01bbf2d784aa3365ba679d0cdacabd', 'ar', 'Hair Botox — Long Hair', 'بوتوكس الشعر – شعر طويل', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d80d5c14d206a5eb7dd89f965091bedc689d119f', 'ar', 'Brazilian Blowout', 'انفجار برازيلي', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b287181a06c7a603dad5304ddd09272b703c20c9', 'ar', 'Show all 13', 'عرض الكل 13', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4fde7f4299c1e3e8d7487625a3a29eb720758e60', 'ar', 'Gel, Russian, BIAB, pedicure', 'جل روسي BIAB باديكير', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b7ac23302d1795794c83b32b1706ea895a0ddda4', 'ar', 'Classic Manicure', 'مانيكير كلاسيكي', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d3d8d5b0d147e5cd244e3aed1c5565d57bc8cf03', 'ar', 'Hospital-grade sterilised tools, 5-free vegan polishes and meticulous cuticle care.', 'أدوات معقمة على مستوى المستشفيات، ملمعات نباتية خالية من 5، وعناية دقيقة بالبشرة.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:120ff2b19bb4254ee4ced2d1303cd0c77fd44ac0', 'ar', 'Gel Manicure', 'جل مانيكير', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4160df8dcb603a6c7a544cf2f9da42721d5afd6e', 'ar', 'Russian Manicure', 'مانيكير روسي', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:123fe10fffa1f76ed18a898f96af2f4363d979af', 'ar', 'BIAB Builder Gel', 'جل البناء BIAB', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4d608c53b0d97473904153dfeb09905b03f55119', 'ar', 'Acrylic Extensions — Full Set', 'ملحقات الأكريليك – مجموعة كاملة', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4259c6ed22b405518762c89308922b9fe9c2dc31', 'ar', 'Gel Extensions / Polygel', 'ملحقات هلام / بوليجيل', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e350d52564ea4dedd65da76d09d748069a7206a8', 'ar', 'Show all 14', 'عرض الكل 14', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4d54f4b45b0339ff07033253b2961105351d0d9d', 'ar', 'Extensions, lift, lamination', 'ملحقات، رفع، التصفيح', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8cfac02d40106819de87b92546bdc073faf30ae7', 'ar', 'Classic Lash Extensions', 'ملحقات لاش الكلاسيكية', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3141a54ca6211279b90595e20ef64959f0ac8005', 'ar', 'Medical-grade adhesive and premium silk lashes, mapped to your eye shape.', 'لاصقة طبية ورموش حريرية فاخرة، مصممة لتناسب شكل عينك.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e6651720b91c99d0a4b26512319d2c7e7eb1ee7a', 'ar', 'Hybrid Lash Extensions', 'ملحقات الرموش الهجينة', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7bfe871db592b30029284156bd0fd4e372dd8f57', 'ar', 'Volume Lash Extensions', 'ملحقات حجم لاش', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fa93340877955bdb58a4f06dad8695f5f3d911e4', 'ar', 'Mega Volume Lashes', 'رموش ميجا فوليوم', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4936dce104274bb275acdf940b85149281ee6ac4', 'ar', 'Lash Infill (2–3 weeks)', 'حشو الرموش (2-3 أسابيع)', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:43607249faeb369f2fad2e5cfc35420eac48b22a', 'ar', 'Lash Lift & Tint', 'رفع وتلوين الرموش', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2f7077b57753637586acb616da4b032fa0af92cb', 'ar', 'Show all 10', 'عرض الكل 10', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9b00bbbda083c7e9a0b85ddecb4c43afadc9d53e', 'ar', 'Threading, wax & sugaring', 'الخيوط والشمع والسكر', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:1577b0f5a22d37f25550979824381335faddd8cc', 'ar', 'Eyebrow Threading', 'تشذيب الحواجب', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ee9d6d277e2e53e7f364357cb3f07682da99e8e0', 'ar', 'Gentle hard wax, sugaring and expert threading for silky skin with minimal redness.', 'شمع صلب لطيف، سكر وخيوط احترافية للحصول على بشرة حريرية بأقل قدر من الاحمرار.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:37db12772da87035233720d6f7e687a162d833fa', 'ar', 'Upper Lip Threading', 'خيوط الشفة العليا', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:bec92a7e705a791deb0daabd8e36a240b0d7a72f', 'ar', 'Full Face Threading', 'خيوط لكامل الوجه', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3e8354304735bd1b6832392961a14a51e1540362', 'ar', 'Full Legs Waxing', 'تشميع كامل الساقين', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:10ea1696222c7e33e9012535bf162ec15af230b3', 'ar', 'Half Legs Waxing', 'تشميع نصف الساقين', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6ee7c19c48de1d6bd5e42a70e949fcc0a65a5b46', 'ar', 'Full Arms Waxing', 'تشميع الذراعين بالكامل', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b48a2f17ff54598608c513223914cf46803df656', 'ar', 'HydraFacial, gold, peels', 'هيدرافيشل،ذهب،قشور', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:90b157ea52b57e43b13eeb71d129e240f9531a3f', 'ar', 'Deep Cleansing Facial', 'تنظيف عميق للوجه', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:40288666f298299f14924fd55d5e5399f523ec9b', 'ar', 'Results-driven facials using HydraFacial, Dr. Renaud and Biologique Recherche protocols.', 'علاجات للوجه تعتمد على النتائج باستخدام بروتوكولات HydraFacial وDr. Renaud وBiologique Recherche.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f83abf265d048d72105fe061eeb253511d9552c4', 'ar', 'HydraFacial Signature', 'توقيع هيدرافيشل', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:add30401d001c459edb84c13bfb20732a0bb4ab0', 'ar', 'HydraFacial Platinum', 'هيدرافيشل بلاتينيوم', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5f2deef12032d65d00da556b0ebae000ca38a8a0', 'ar', '24K Gold Facial', 'الوجه من الذهب عيار 24 قيراط', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d53ced99933f18293622920b4ff0d99d8a5b7d2c', 'ar', 'Oxygen Infusion Facial', 'حقن الأكسجين للوجه', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d8c575f94e82b08e8f9b93460aefea9e72cf1f23', 'ar', 'Anti-Ageing Collagen Facial', 'الوجه بالكولاجين المضاد للشيخوخة', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f2025021f1533de7dcef26c2eb15f9c3b0a0a039', 'ar', 'Botox, fillers, laser', 'البوتوكس، الحشو، الليزر', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b7d421c985c74f894e26511da8a46348ccb462e0', 'ar', 'Botox Anti-Wrinkle — 1 Area', 'البوتوكس المضاد للتجاعيد - منطقة واحدة', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:0eb0a73932ead985b5822cee900b18bf3f027167', 'ar', 'Performed by DHA-licensed doctors & nurses at our partner medical clinics. Consultation included.', 'يتم إجراؤها بواسطة أطباء وممرضين مرخصين من هيئة الصحة بدبي في العيادات الطبية الشريكة لنا. وشملت التشاور.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:673954f8414c04afa5f2b70146e4d1b79203f789', 'ar', 'Botox Anti-Wrinkle — 3 Areas', 'البوتوكس المضاد للتجاعيد — 3 مناطق', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:06e414c69050a95596223b3df62bd3164b1caf60', 'ar', 'Lip Filler (1 ml)', 'حشو الشفاه (1 مل)', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:08308a9f9a99966f75baf6fe40be469696dd66fd', 'ar', 'Profhilo Skin Booster', 'بروفايلو مقوي البشرة', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:37f3d1725d16f8715b18eaa972177da25021bee8', 'ar', 'Laser Hair Removal — Full Body', 'إزالة الشعر بالليزر – كامل الجسم', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d578bc74a51c7764d4b30df0cd2ef1a4e4a48cc2', 'ar', 'Laser Hair Removal — Underarms', 'إزالة الشعر بالليزر – تحت الإبطين', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7cde7d700ad9defdf1b60be0feab905c0f450e30', 'ar', 'Show all 7', 'عرض الكل 7', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6c206cf73b9200105273bc7da879e452d8fab17f', 'ar', 'Massage, hammam, scrubs', 'التدليك والحمام والدعك', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:96175b6409c200f9414416e1a5261b6c456ecc84', 'ar', 'Swedish Massage (60 min)', 'التدليك السويدي (60 دقيقة)', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5299f3df54d01c01bd929f210992578b2a73e17c', 'ar', 'Restorative rituals with organic oils, traditional hammam black soap and kessa exfoliation.', 'طقوس ترميمية بالزيوت العضوية والصابون التقليدي للحمام الأسود وتقشير كيسا.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:053405576033d7dc37cbcc54b0056c5bb3e1d9e7', 'ar', 'Deep Tissue Massage (60 min)', 'تدليك الأنسجة العميقة (60 دقيقة)', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:1bc6e944a69a713613fcbaecd48324d12e1a4e03', 'ar', 'Hot Stone Massage (75 min)', 'تدليك الحجر الساخن (75 دقيقة)', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:553060bb15cff224a06d05c70e45fdcc7a32b734', 'ar', 'Aromatherapy Massage (60 min)', 'التدليك العطري (60 دقيقة)', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d264278bb226fd1f4afe1f0834eadaf520b55a76', 'ar', 'Lymphatic Drainage Massage', 'تدليك التصريف اللمفاوي', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b9c8dc37da0c097bd58a0fd2790136a5d124fad5', 'ar', 'Prenatal Massage', 'تدليك ما قبل الولادة', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c93a24ea3065d87399d666f30d5e7c01a91b6119', 'ar', 'Show all 11', 'عرض الكل 11', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:68b7141fae6d8c9c8c012d889995e602f9e38ab0', 'ar', 'Soft glam to bridal', 'بريق ناعم للعروس', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5c467f30392825ed69697d8b68a5dc54ade3e1c3', 'ar', 'Soft Glam / Day Makeup', 'سوفت جلام / مكياج نهاري', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e91c43e7f1607632b2009713dccd2109e2cac610', 'ar', 'Long-wear, camera-ready makeup with Charlotte Tilbury, Dior & Huda Beauty.', 'مكياج طويل الأمد وجاهز للكاميرا مع شارلوت تيلبوري وديور وهدى بيوتي.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:60d854db100652b19e2d6f0c5a340677aa341d30', 'ar', 'Full Glam / Evening Makeup', 'مكياج كامل / مكياج مسائي', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7ebb5f978bdffad4304a4c1c9026456fe36e2d6f', 'ar', 'Makeup + Hairstyling', 'مكياج + تسريحة شعر', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d034365ca95f57ca762b1ff3ecd549497fddd778', 'ar', 'Bridal Makeup & Hair', 'مكياج الزفاف والشعر', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:abb7a89e2c4b38534b61c4b381e512915ea03761', 'ar', 'Bridesmaid / Guest Glam', 'وصيفة الشرف / ضيف جلام', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:50454fcd35a90142e1ea18d4e394b7d3ec1daf44', 'ar', 'Strip Lashes Add-on', 'ملحق تجريد الرموش', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:10c2a23a813cc57bf50ce52445e2cc4329181ce7', 'ar', 'Traditional & bridal henna', 'الحناء التقليدية والعروسية', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:567e1817e17c7d5d524154b38a8b4a255bcccf64', 'ar', 'Henna — One Hand (Simple)', 'الحناء – يد واحدة (بسيطة)', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:bfb4ef204f9ee2c162b150808b94dcaacb73d7f8', 'ar', '100% natural organic henna, Khaleeji, Indian and Moroccan designs.', 'حناء عضوية طبيعية 100%، تصاميم خليجية وهندية ومغربية.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4b49385d3243a325f35beb3120057987e9b6b957', 'ar', 'Henna — Both Hands Full', 'الحناء - كلتا اليدين ممتلئتين', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:210ce1dce11a4c480b8d63d351677601075e052a', 'ar', 'Henna — Feet', 'الحناء – القدمين', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2e66f6a7daac87d2a55f25bbf9f3c52e4841262e', 'ar', 'Bridal Henna', 'حناء العروس', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:908824b9fd7f9351a43bd884763f18352a0e5ac0', 'ar', 'Curated beauty rituals', 'طقوس الجمال المنسقة', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:0058a50d380e157bb6339ec974191555f309f7fc', 'ar', 'Curated rituals combining our signature services at a special package price.', 'طقوس منسقة تجمع بين خدماتنا المميزة بسعر حزمة خاص.', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d62fff57885c47c8e4361b415f54913d084e20a3', 'ar', 'Pamper Day Package', 'باقة يوم التدليل', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9248c246bf3d17f164fd03d3b3fdca3be0438477', 'ar', 'Mother & Daughter Mani-Pedi', 'الأم والابنة مانيكير بيدي', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e4488fbbf817a7cd54ac0bbece5e5d6ab53bd5e0', 'ar', 'Pre-Event Express (Blow Dry + Gel Mani)', 'ما قبل الحدث السريع (سشوار + جل مانيكير)', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d2e3652f9ce2293e0be2e096c1c3dcde55ed4bcf', 'ar', 'Search treatments…', 'علاجات البحث...', '2026-12-05 15:27:27.575481');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:69acb33b6ca4b622480c266abde859e2766b22cd', 'ar', 'Earn 1 point for every AED. Tiers upgrade automatically — no fees, no forms.', 'احصل على نقطة واحدة مقابل كل درهم. تتم ترقية المستويات تلقائيًا - بدون رسوم أو نماذج.', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:435080ba6692671b1cd0e1c5e9420261ddd2be1c', 'ar', 'Tiers', 'طبقات', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:bf6f5b8fbe25ea8138165db283dc85bcab2e7f63', 'ar', 'Value cards', 'بطاقات القيمة', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9d8f5fa29b5175bda2d51f5178b81f57eaadc07a', 'ar', 'Four tiers', 'أربع طبقات', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e43caa658293575851bc3810d9d397fdc1d0ab84', 'ar', 'Rise with every visit', 'ترتفع مع كل زيارة', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ae1f08a4abe845b62db939145004b001285ab8eb', 'ar', 'Join free', 'انضم مجانا', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6639dfb8092084b1c14861a31ad9ff81d1f1c4dc', 'ar', 'AED 50 welcome coupon', 'قسيمة ترحيبية بقيمة 50 درهمًا إماراتيًا', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b30d9a54b6f85c0b3600b9b664c9e785d85be244', 'ar', 'Member-only offers', 'عروض للأعضاء فقط', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3a9742da1a6e22d88e9b3e4f38db27a5199fb98f', 'ar', '1,500 points', '1500 نقطة', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fc84026047116e865a20734c86c03759ec4be522', 'ar', '5% off all services', 'خصم 5% على جميع الخدمات', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5f942d3b4822bdcd8c4a1afc5e0e52cbaad6dd45', 'ar', 'Free home-visit fee', 'رسوم الزيارة المنزلية مجانية', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:289254dac5f42ff651b172e6738a9117cfb3e329', 'ar', 'Priority booking', 'أولوية الحجز', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:308dbc6f0668334441dad615adee5ca4ce3179db', 'ar', '4,000 points', '4000 نقطة', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fd672f9b81b092c44490df209fe51811f70000cf', 'ar', '10% off all services', 'خصم 10% على جميع الخدمات', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ae1364d86d95edf8addafa13559da584a67f2d77', 'ar', 'Free Olaplex add-on', 'إضافة مجانية لـ Olaplex', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8a5cec30351342c63128a9a074e0c137a06f7dfa', 'ar', 'Dedicated concierge', 'بواب مخصص', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:490fbb87b2e2749f2876be8089b6488ab0f0e942', 'ar', '8,000 points', '8000 نقطة', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:826d5b03e57e29558db4290eda03ab03c99fdc8e', 'ar', '15% off + VIP suite', 'خصم 15% + جناح VIP', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b3dff4763384d3f74611e01c3b6497db0e48fc8f', 'ar', 'Bridal & event priority', 'أولوية الزفاف والمناسبات', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c0a40d127f645dab33ffb5b18e2f64659d1b3150', 'ar', 'Quarterly pamper gift', 'هدية تدليل ربع سنوية', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5278249fd7c87a2a78d9f4ea2379c2bc7dd35fc0', 'ar', 'Value & package cards', 'بطاقات القيمة والحزمة', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6774e6ff9abf70bcaa973e0cbb34b20523344ef9', 'ar', 'Prepay, and we add more', 'الدفع المسبق، ونضيف المزيد', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:93b74a52f8217b5faeb25c1f262250a7fc42619b', 'ar', 'Purchase at any Lumière salon or via our concierge on WhatsApp. Cards are linked to your account and can be used online at checkout or redeemed in salon.', 'قم بالشراء من أي صالون Lumière أو عبر خدمة الكونسيرج لدينا على WhatsApp. ترتبط البطاقات بحسابك ويمكن استخدامها عبر الإنترنت عند الخروج أو استبدالها في الصالون.', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:149acf8f4a942b2abb9a1611f8ab8da1eb69e872', 'ar', 'My wallet', 'محفظتي', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b84252f44e8004b39356fcb0b6547bbfe3fdf7b5', 'ar', 'Pay AED 2,000', 'ادفع 2000 درهم', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:48e87ec00da13450c09985a58462d232a95b09af', 'ar', 'Get AED 2,200', 'احصل على 2,200 درهم', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5e8a9ff576b2ed2901968ae0352976f4f102864b', 'ar', 'Pay AED 5,000', 'ادفع 5000 درهم', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f67e89f2820d5e6a2b5e0754e9548f40a1c00d24', 'ar', 'Get AED 5,750', 'احصل على 5,750 درهم', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:dba10479e816d3136b0eebcaf5086936a46f9165', 'ar', '10 × Gel Mani-Pedi', '10 × جل مانيكير وباديكير', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b9d5a6501ebd69ac928e93961947d0d7b0aef73c', 'ar', 'AED 2,700 · save 500', '2,700 درهم · توفير 500', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:62f98d886af3fbe6658ea525d348e95da87a30c4', 'ar', '6 × Blow Dry', '6 × سشوار', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:677683a782eed0b0a83055309ce740cd1aa2f147', 'ar', 'AED 900 · save 180', '900 درهم · توفير 180', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:be9cae0b1fdbfc42ea7dee570b695467f2403ed1', 'ar', 'Exclusive offers', 'عروض حصرية', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:01da28450f611b8ec8d6c77d85025f5102109296', 'ar', 'This month at Lumière', 'هذا الشهر في لوميير', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:0c1a631396ce9c1c0898f5807037fcaf28d2ee4c', 'ar', '15% off your first booking', 'خصم 15% على حجزك الأول', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9086037fc1659d061eb325899a7d22f465745008', 'ar', 'Min. spend AED 200', 'دقيقة. أنفق 200 درهم', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:1d4d43cc6f3a833e0340a0d1794b6d7b9958657e', 'ar', 'Use', 'يستخدم', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:793a39f4fb3955c104b963cf67b92bb154ee1bf8', 'ar', 'AED 100 off home services', 'خصم 100 درهم على الخدمات المنزلية', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e74be51b20cef927576b21d3290ecaa0f2729bb9', 'ar', 'Orders over AED 600', 'الطلبات التي تزيد عن 600 درهم', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2087f1cc4788beb1d9a26cc9b79723608e83caf8', 'ar', 'Bridal trial on us', 'محاكمة الزفاف علينا', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:acd6cfefa2731d9ca4b0f4e22e69aa5505a95393', 'ar', 'With Bridal Glow Package', 'مع باقة توهج الزفاف', '2026-12-05 15:32:33.227809');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6853c98a6f4358bbfed1b3b9c81d308649299b0f', 'ar', 'Member', 'عضو', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6a23948fc2b2abea17a2d5973fde47ecb2de8129', 'ar', 'Welcome back, Sarah', 'مرحبًا بعودتك يا سارة', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e49519bf903febcab306cf547b24a46a0f90141c', 'ar', 'Today · 16:00 — Hair Botox — Short Hair + Olaplex Bond Repair', 'اليوم · الساعة 16:00 — بوتوكس الشعر — الشعر القصير + إصلاح Olaplex Bond', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6484f5a401b32fbbf2d524f0edc3d8dc148078c2', 'ar', 'with Layla Mansour', 'مع ليلى منصور', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:473676a403b288318e7154e531a25770e1eaf1ca', 'ar', 'Stylist assigned', 'تم تعيين المصمم', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b1c5a7af06ba8c911bcfd11f72d7463fed9a472d', 'ar', 'Track', 'مسار', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:56167eca67d684954cfd257ac995bfde8015e889', 'ar', 'fee over AED 300', 'الرسوم أكثر من 300 درهم', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:822d49e1e30027b3775ba2af3a58cdd775e86927', 'ar', 'Choose ''At home'', pick your treatments, artist and time. You''ll get notifications when your artist departs, arrives and starts. Home visits are free on orders of AED 300 or more (AED 50 below that).', 'اختر "في المنزل"، واختر علاجاتك والفنان والوقت. ستتلقى إشعارات عند مغادرة الفنان الخاص بك ووصوله وبدء العمل. الزيارات المنزلية مجانية للطلبات التي تبلغ قيمتها 300 درهم أو أكثر (50 درهماً أقل من ذلك).', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:135229c7beadb48dd31d1567028d035586fb41f3', 'ar', 'Bookings', 'الحجوزات', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:94563ec383e29aa3743abd9b337b2e084fb199fb', 'ar', 'Me', 'أنا', '2026-12-05 15:54:33.714134');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:187579e3a78471b957420d186d8840018ad2b3e7', 'ar', 'Reserve', 'احتياطي', '2026-12-05 15:56:40.64164');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:cd0de3d6cde522d19b39dd9fea0787abc9932b0a', 'ar', 'Step 1 of 4', 'الخطوة 1 من 4', '2026-12-05 15:56:40.64164');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2ba79fbd2eb495b8813d183ad20490d0be412a30', 'ar', 'Visit one of our salons', 'قم بزيارة أحد صالوناتنا', '2026-12-05 15:56:40.64164');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:113728cffcf12d339a0666653242f9e2b3c6b955', 'ar', 'Free visit over AED 300', 'زيارة مجانية لأكثر من 300 درهم', '2026-12-05 15:56:40.64164');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6d46a4b0009e5983021949ece915d41530711155', 'ar', 'Girls'' Haircut (Under 12)', 'قص شعر البنات (تحت 12 سنة)', '2026-12-05 15:56:40.64164');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c0bb43b1c5f13c2712da66008f44ae3e0dc113a2', 'ar', 'Tape-in Hair Extensions (Full Set)', 'وصلات شعر مثبتة بشريط (مجموعة كاملة)', '2026-12-05 15:56:40.64164');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9f6ce2c758205c382276102b800867c1b141085d', 'ar', 'No treatments selected yet', 'لم يتم تحديد أي علاجات حتى الآن', '2026-12-05 15:56:40.64164');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:fcd0297a6960822aedb0cd631bf1e80c253bd724', 'ar', 'Select at least one treatment to continue', 'حدد علاجًا واحدًا على الأقل للمتابعة', '2026-12-05 15:56:40.64164');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e963907dac5cd5c017869b4c96c18021c9bd058b', 'ar', 'Remove', 'يزيل', '2026-12-05 15:56:45.970196');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:05b19987b3e5b0f6a98ca731e614510fcd7aee48', 'ar', 'treatment(s)', 'العلاج (العلاجات)', '2026-12-05 15:56:45.970196');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ad6edbbc2359e7c3429074509c5895a9f06358a6', 'ar', 'Step 2 of 4', 'الخطوة 2 من 4', '2026-12-05 15:56:47.360237');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e6c73f467836f0ef2d5914365f8dc939a875a8ce', 'ar', 'Choose your salon', 'اختر صالونك', '2026-12-05 15:56:47.360237');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ab64ea9b1de743c01278c5d1ca14a66a15f8c356', 'ar', 'Flagship', 'الرائد', '2026-12-05 15:56:47.360237');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:115f8c1c07791dc70e885d8e97cb31ef3462b4d7', 'ar', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd, Downtown Dubai', 'برج بوليفارد بلازا 1، شارع الشيخ محمد بن راشد، وسط مدينة دبي', '2026-12-05 15:56:47.360237');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d898e0086b9d6236613fee4d43374443608f329d', 'ar', 'Partner salon', 'صالون الشريك', '2026-12-05 15:56:47.360237');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2d2eb24700177eb56928ee937abea940ef3a81d9', 'ar', 'Marina Walk, Shop 12, Dubai Marina, Dubai Marina', 'مارينا ووك، متجر 12، دبي مارينا، دبي مارينا', '2026-12-05 15:56:47.360237');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:42b9ff43461b8613d789508cd53e5563c5b2174a', 'ar', 'Jumeirah Beach Road, Villa 45, Jumeirah', 'طريق شاطئ الجميرا، فيلا 45، جميرا', '2026-12-05 15:56:47.360237');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4bb66909550449adbf4a128eba9a9ef219948460', 'ar', 'Choose a salon to continue', 'اختر صالونًا للمتابعة', '2026-12-05 15:56:47.360237');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:28e913ae008df4bc6902eed09a066ecf0bb9c3b0', 'ar', 'Choose where — and who', 'اختر أين – ومن', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:358b1f25d5a8e4024c895502e6d2526a1f9709f4', 'ar', 'Lumière Flagship · Downtown', 'لوميير الرائد · وسط المدينة', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:871e30aced4d0175207fd29c66fec17a9d168f57', 'ar', 'Boulevard Plaza Tower 1, Sheikh Mohammed bin Rashid Blvd', 'برج بوليفارد بلازا 1، شارع الشيخ محمد بن راشد', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d005eb2c2f641fa0a34797530e0fc406e8880e88', 'ar', 'Downtown Dubai', 'وسط مدينة دبي', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b7be2dffc69620133d0144d409303e07890128a3', 'ar', 'Our 6,000 sq ft flagship overlooking Burj Khalifa — private suites, Moroccan hammam and bridal atelier.', 'فندقنا الرئيسي الذي تبلغ مساحته 6000 قدم مربع ويطل على برج خليفة - أجنحة خاصة وحمام مغربي ومشغل زفاف.', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5187901108032218b50f81b3ccdd2a40dd646d70', 'ar', 'Maria Santos', 'ماريا سانتوس', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e66ca67b03e85fd74803117aed8611566efe3dc1', 'ar', 'Elena Petrova', 'ايلينا بتروفا', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c0a6f7835786531b62073cccd705247d63caf8e2', 'ar', 'Facials & Skin · Aesthetics & Laser', 'علاجات الوجه والجلد · التجميل والليزر', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2447d981ade3dacd9f21169e2de54f14caa81330', 'ar', 'Priya Sharma', 'بريا شارما', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6782e7295b9f1e687858c8df7a7e828c1274d22a', 'ar', 'Makeup · Henna', 'مكياج · الحناء', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f953dd2eece37e753cc15048c2a7929657f29638', 'ar', 'Fatima Zahra', 'فاطمة الزهراء', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7207f5b9c76f255a2a9c50d2eccecb5d7d752d6d', 'ar', 'Massage & Moroccan Bath · Threading & Waxing', 'مساج وحمام مغربي · إزالة الشعر بالخيط والشمع', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:53800e7b5a810535bb5f2ebb9419a232282b0190', 'ar', 'Layla Mansour', 'ليلى منصور', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2bd99fb5658e080928569eb0fbce5492eb42f04c', 'ar', 'Hair Styling & Cuts · Hair Colour', 'تصفيف الشعر وقصاته ​​· لون الشعر', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d8fe78a81e4af6a0d4f3eb81f38bc4ddeefa9b88', 'ar', 'Rose Gold Beauty Lounge', 'صالة روز جولد للتجميل', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:89feafa16e295332c6f19054e62bd43a0ec5dfdd', 'ar', 'Marina Walk, Shop 12, Dubai Marina', 'مارينا ووك، متجر 12، دبي مارينا', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:18e329f406975c3725df340d0918c249f04d9911', 'ar', 'Boutique colour & lash studio on Marina Walk with sea views.', 'استوديو بوتيكي للألوان والرموش في ممشى مارينا مع إطلالات على البحر.', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:dea3fa41bcf0dec65e6596f6ec220b51ee9bcc9f', 'ar', 'Chloe Martin', 'كلوي مارتن', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f888f1bf3a4f06d056cba11015e0c35cb2884b05', 'ar', 'Hair Colour · Hair Styling & Cuts', 'لون الشعر · تصفيف الشعر وقصاته', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6456148727b05925b4347a50f7cac625e5f1f22b', 'ar', 'Joy Reyes', 'جوي رييس', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ffacaef1f5d96af07d250e5e95ca7ae6cfe20cc3', 'ar', 'Lashes & Brows · Threading & Waxing', 'الرموش والحواجب · الخيط وإزالة الشعر بالشمع', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:31e2c027b09cf78ced72c4dcc4f97e7a91ec3d63', 'ar', 'Jumeirah Glow Studio', 'جميرا جلو ستوديو', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3eb4eec50d392ffcba489c6b051d74909d35484f', 'ar', 'Jumeirah Beach Road, Villa 45', 'طريق شاطئ الجميرا، فيلا 45', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:585f5d83890e2755fa26f9e71f358b6f2fc5df43', 'ar', 'Jumeirah', 'جميرا', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:18191b8728e2990760cd69c1fb0c2c0d824e9d2e', 'ar', 'Villa salon specialising in keratin, hair botox & nails.', 'صالون فيلا متخصص في الكيراتين وبوتوكس الشعر والأظافر.', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:cf3bc6e1aaa5268713b41dbe1e18d8d1c7fc62c2', 'ar', 'Nour Haddad', 'نور حداد', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b38a28647ecd76d46f7a495ed331923bf123d03e', 'ar', 'Keratin & Hair Botox · Hair Styling & Cuts', 'الكيراتين وبوتوكس الشعر · تصفيف الشعر وقصاته', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:6806ed4b08b5fbdd9162cdedcafdd582f9e29224', 'ar', 'Ana Lima', 'آنا ليما', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:553f02ca9b2adb107ca7d0712bb833037bbe54a6', 'ar', 'Nails · Threading & Waxing', 'الأظافر · الخيوط والشمع', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9df03e3d2b245b7a3702548f7fe22b545a22ec69', 'ar', 'Independent artist', 'فنان مستقل', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4d837e71d8a193aaf4063db3756232db9b5cbb15', 'ar', 'Sofia Ivanova · Lash Artist', 'صوفيا ايفانوفا · فنانة الرموش', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4fd3ef3167fb97ee2e78278cada0bcc5ee72f113', 'ar', 'Cluster T, JLT', 'المجموعة T، أبراج بحيرات جميرا', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:3f17df26bced4c3be659a4d1989570c182087d42', 'ar', 'Independent lash & brow artist — home service only.', 'فنان رموش وحواجب مستقل - خدمة منزلية فقط.', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4f3e902272ffabc84c26f596c977a9c8bfcbcfa5', 'ar', 'Sofia Ivanova', 'صوفيا ايفانوفا', '2026-12-05 15:57:55.907078');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c9388ad0739ae942de2c56e0cde05c45f9e1f302', 'ar', 'One entrance for everyone.', 'مدخل واحد للجميع.', '2026-12-05 15:57:59.522579');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:928f04d5a117229aa0cb0cc2bdaade9c1a81e375', 'ar', 'Members, staff, partner salons and the platform team all sign in here — you are taken to your own space automatically.', 'يقوم جميع الأعضاء والموظفين والصالونات الشريكة وفريق المنصة بتسجيل الدخول هنا - يتم نقلك إلى مساحتك الخاصة تلقائيًا.', '2026-12-05 15:57:59.522579');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b807833efc6592c9073c4c3fa139ebca10f53c6b', 'ar', 'Welcome back', 'مرحبًا بعودتك', '2026-12-05 15:57:59.522579');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:84add5b2952787581cb9a8851eef63d1ec75d22b', 'ar', 'Email', 'بريد إلكتروني', '2026-12-05 15:57:59.522579');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8be3c943b1609fffbfc51aad666d0a04adf83c9d', 'ar', 'Password', 'كلمة المرور', '2026-12-05 15:57:59.522579');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b9a5cd31737cc8454095d20550690823de5706d3', 'ar', 'Test accounts · tap to enter', 'حسابات الاختبار · اضغط للدخول', '2026-12-05 15:57:59.522579');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:34ac37f56e147bf65348041b11e13fc683dfb136', 'ar', 'Back to home', 'العودة إلى المنزل', '2026-12-05 15:57:59.522579');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ccba8e7c33408cdbc1b9b33bb6faacd81de462ab', 'ar', 'Apply as a partner salon', 'التقديم كصالون شريك', '2026-12-05 15:57:59.522579');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:0efa5b6855e4c553df1d8a9e8080d6d17f05e6dc', 'ar', 'Gold member', 'عضو ذهبي', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8ee21d6c3e21299b646263834262c39f9dc52bbd', 'ar', 'Hello, Sarah', 'مرحبا سارة', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7fa140437ce4799fd3ed1c9325da6052edd93fed', 'ar', 'PRIVÉ ·', 'خاص ·', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:f425b08f6c1bd728672dfa58eb48d111e01751a1', 'ar', 'Member since', 'عضو منذ', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:d6f0424a19e364a816461027c9c66a2a16f9d7da', 'ar', '23 points to Platinum', '23 نقطة للبلاتينيوم', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c58d9ac2f243c0ffa215451a35a5e3eeb5b543b7', 'ar', 'Book a new treatment', 'حجز علاج جديد', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:62f840329e11a4078139f516e8def3caca51b459', 'ar', 'Artist to be assigned', 'الفنان الذي سيتم تعيينه', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ccdb9f620865b8876c50b06a01b4aa155b0fa0f7', 'ar', 'Wash & Blow Dry — Short + Women''s Haircut & Blow Dry', 'غسل وتجفيف – قصير + قص شعر نسائي وتجفيفه بالسيشوار', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:37ddeed8e07ba9ca904520c7d5c1cbbea20d929d', 'ar', 'Marina Gate 2, Apt 1804, Dubai Marina', 'بوابة المارينا 2، شقة 1804، دبي مارينا', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:963497a229de1e6f99aa988b6664e14b5a194e48', 'ar', '2 card(s) · 3 coupon(s)', '2 بطاقة (بطاقات) · 3 قسيمة (قسائم)', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:2cba8756dbc2c1944a67a2e3a0ab4324c37707be', 'ar', 'Chat with the platform or your artist', 'الدردشة مع المنصة أو الفنان الخاص بك', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5b0a12c03a42528248d1a117178082653c08ab76', 'ar', 'Profile & address', 'الملف الشخصي والعنوان', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:8c684290ce0b8a8e6cee79a145e17554064a4760', 'ar', 'Change password', 'تغيير كلمة المرور', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:ec1565341e503e7ac5288afcd9f84764c11aa046', 'ar', 'customer@lumiere.ae', 'customer@lumiere.ae', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:c0419fbaa5fbd4bd9f67dfff2736689f5bf1b299', 'ar', 'Membership benefits', 'فوائد العضوية', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:a2d764c4b34ff7356b2539956a70c2ea05fb0064', 'ar', 'Tiers, value cards and offers', 'المستويات وبطاقات القيمة والعروض', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:59d08009908a6e70055bcbf1da9fd9b9426ebdcb', 'ar', 'WhatsApp concierge', 'بواب واتساب', '2026-12-05 15:58:11.128634');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:4582a63d17646f904d0f8c4b302224f10bcdec72', 'ar', 'Wash & Blow Dry — Long + Women''s Haircut & Blow Dry', 'غسل وتجفيف – طويل + قص شعر نسائي وتجفيفه بالمجفف', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e9f417c7ee554ef8ac0949eedb0e26bb867d198e', 'ar', 'Marina Gate 2, Apt 1804, Dubai Marina, Dubai Marina', 'بوابة المارينا 2، شقة 1804، دبي مارينا، دبي مارينا', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:b0d9bc6b0e7a4339d25d0a832cc82ecdfcf52c0e', 'ar', 'Hair Botox — Short Hair + Olaplex Bond Repair', 'بوتوكس الشعر — الشعر القصير + إصلاح Olaplex Bond', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:e24e824b68118fff14de0778b82b4c9dbfb94b46', 'ar', 'Assigned', 'مُكَلَّف', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:90ccd6497400b5576aeca1bd94af74aae1e0a250', 'ar', 'History', 'تاريخ', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:31db5a8e777e7dede17fb14b6c247aa0f6246f52', 'ar', 'Gel Pedicure + Gel Manicure', 'باديكير جل + مناكير جل', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:9ba82203a6c1787629b0d45b67920a87708f4e2c', 'ar', 'Marina Gate 2, Dubai Marina', 'بوابة المارينا 2، مرسى دبي', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:aa099fbb4106e5774e66aa3b7dd9e60e46ff15e0', 'ar', 'Classic Moroccan Bath', 'الحمام المغربي الكلاسيكي', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:78da90510115573090e7d9d21c66a07ce476ce0c', 'ar', 'Full Arms Waxing + Lash Lift & Tint', 'واكس لكامل الذراعين + رفع وصبغ الرموش', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:7a15e122eb7c945cad64db2b29713ee22c83d3e4', 'ar', 'French Tips Add-on', 'نصائح فرنسية إضافية', '2026-12-05 15:58:14.182365');
INSERT INTO public.translations (id, lang, src, dst, created_at) VALUES ('ar:5f286d8a536c56a3152637782ea3ab0e0c5ac88c', 'ar', 'Henna Brows + Hybrid Lash Extensions', 'حواجب الحناء + وصلات رموش هجينة', '2026-12-05 15:58:14.182365');


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (2, 'Nadia Karim', 'partner@lumiere.ae', '+971502220002', '$2b$10$9FgUgnZ/.6F3u5gRUXKve.RuOWPCUbnASaAQJuL.tB45mJbH0Ui.G', 'partner', 'https://images.pexels.com/photos/7818310/pexels-photo-7818310.jpeg?auto=compress&cs=tinysrgb&w=400', 'Salon Owner', '', '', 2, '', '', NULL, '10:00', '22:00', false, false, 4.9, 0, 'Silver', '', '', true, '2026-12-05 14:48:26.623236', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (3, 'Hessa Al Mansoori', 'glow@lumiere.ae', '+971502220003', '$2b$10$sSgVHdqFa7HRorpouxK/fuNy3SJYComjzCjIYSvLqcokMiGbZ3iX6', 'partner', 'https://images.pexels.com/photos/16791445/pexels-photo-16791445.jpeg?auto=compress&cs=tinysrgb&w=400', 'Salon Owner', '', '', 3, '', '', NULL, '10:00', '22:00', false, false, 4.9, 0, 'Silver', '', '', true, '2026-12-05 14:48:26.623236', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (5, 'Rania Saeed', 'spa@lumiere.ae', '+971502220005', '$2b$10$BIt4Vnbp4vDAzai4rrdjDOnjRYxzvYU5SN4/bYtF6efSCKEHGLX0i', 'partner', 'https://images.pexels.com/photos/5951762/pexels-photo-5951762.jpeg?auto=compress&cs=tinysrgb&w=400', 'Spa Manager', '', '', 5, '', '', NULL, '10:00', '22:00', false, false, 4.9, 0, 'Silver', '', '', true, '2026-12-05 14:48:26.623236', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (1, 'Amira Hassan', 'admin@lumiere.ae', '+971501110001', '$2b$10$.JnD0jvXk1bgWWYgVEVwoe2b8gtj0pVEGfQWP2s7NGiihQevMi162', 'admin', 'https://images.pexels.com/photos/10593047/pexels-photo-10593047.jpeg?auto=compress&cs=tinysrgb&w=400', 'Platform Director', '', '', 1, '', '', NULL, '10:00', '22:00', false, false, 4.9, 0, 'Silver', '', '', true, '2026-12-05 14:48:26.303103', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (7, 'Maria Santos', 'maria@lumiere.ae', '+971503330002', '$2b$10$Xd/RgMnTHqKDd6yJ6z6aG.beb16WEzrh2MpyEze9kEielXXjfLD16', 'staff', 'https://images.pexels.com/photos/3993302/pexels-photo-3993302.jpeg?auto=compress&cs=tinysrgb&w=600', 'Nail Artist', 'Russian manicure & BIAB expert.', 'nails', 1, '', '', NULL, '10:00', '22:00', false, true, 4.9, 0, 'Silver', '', '', true, '2026-12-05 14:48:27.337005', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (8, 'Elena Petrova', 'elena@lumiere.ae', '+971503330003', '$2b$10$yVOt2hSnvlmI.HEyjq91qOmmAbbYvjBLvSeCYL5/WSxLOIauQh6jq', 'staff', 'https://images.pexels.com/photos/8834025/pexels-photo-8834025.jpeg?auto=compress&cs=tinysrgb&w=600', 'Skin Therapist', 'Certified HydraFacial & Dr. Renaud therapist.', 'facials,aesthetics', 1, '', '', NULL, '09:00', '18:00', true, false, 4.8, 0, 'Silver', '', '', true, '2026-12-05 14:48:27.337005', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (9, 'Priya Sharma', 'priya@lumiere.ae', '+971503330004', '$2b$10$QW7B4qRWj5UMke92X4NsXOG7YF2LVD/YJGCSWGjzXxMtSE5KBqYbO', 'staff', 'https://images.pexels.com/photos/3992860/pexels-photo-3992860.jpeg?auto=compress&cs=tinysrgb&w=600', 'Makeup & Henna Artist', 'Bridal makeup artist featured in Brides of Arabia.', 'makeup,henna,packages', 1, '', '', NULL, '10:00', '22:00', false, false, 5, 0, 'Silver', '', '', true, '2026-12-05 14:48:27.337005', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (10, 'Fatima Zahra', 'fatima@lumiere.ae', '+971503330005', '$2b$10$l/38441yWSjnx3Vfwzvy9uIYnJUEj8rKI0lCYWckSBHRRHzhzof1q', 'staff', 'https://images.pexels.com/photos/3992856/pexels-photo-3992856.jpeg?auto=compress&cs=tinysrgb&w=600', 'Spa & Hammam Therapist', 'Moroccan-trained hammam & massage therapist.', 'spa,waxing', 1, '', '', NULL, '10:00', '22:00', false, false, 4.9, 0, 'Silver', '', '', true, '2026-12-05 14:48:27.337005', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (12, 'Joy Reyes', 'joy@lumiere.ae', '+971503330007', '$2b$10$YO4ddqbOHgnc1zI9Mm6tBOYkFUFiTwAMAwpAHGAUVx1T6nnyYuH0q', 'staff', 'https://images.pexels.com/photos/15874639/pexels-photo-15874639.jpeg?auto=compress&cs=tinysrgb&w=600', 'Lash Technician', '', 'lashes,waxing', 2, '', '', NULL, '10:00', '22:00', false, false, 4.7, 0, 'Silver', '', '', true, '2026-12-05 14:48:27.337005', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (13, 'Nour Haddad', 'nour@lumiere.ae', '+971503330008', '$2b$10$LOq4TqRFiiq7j0ME./DAn.MVvxptgzwVdMv268vNcf9P3skbN0mpK', 'staff', 'https://images.pexels.com/photos/7819749/pexels-photo-7819749.jpeg?auto=compress&cs=tinysrgb&w=600', 'Keratin Expert', '', 'treatments,hair', 3, '', '', NULL, '10:00', '22:00', false, false, 4.8, 0, 'Silver', '', '', true, '2026-12-05 14:48:27.337005', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (14, 'Ana Lima', 'ana@lumiere.ae', '+971503330009', '$2b$10$uK93vTfAsPVXhclI4Ei8HevDyBAxWsviUuT3JMiSq3yqMU2V430KK', 'staff', 'https://images.pexels.com/photos/29096366/pexels-photo-29096366.jpeg?auto=compress&cs=tinysrgb&w=600', 'Nail & Wax Specialist', '', 'nails,waxing', 3, '', '', NULL, '10:00', '22:00', false, false, 4.7, 0, 'Silver', '', '', true, '2026-12-05 14:48:27.337005', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (4, 'Sofia Ivanova', 'freelancer@lumiere.ae', '+971502220004', '$2b$10$9FgUgnZ/.6F3u5gRUXKve.RuOWPCUbnASaAQJuL.tB45mJbH0Ui.G', 'partner', 'https://images.pexels.com/photos/13690113/pexels-photo-13690113.jpeg?auto=compress&cs=tinysrgb&w=600', 'Lash & Brow Artist', 'Russian-trained lash artist, 9 years experience. Home visits across JLT, Marina & Palm.', 'lashes,waxing', 4, '', '', NULL, '10:00', '22:00', false, false, 5, 0, 'Silver', '', '', true, '2026-12-05 14:48:26.623236', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (11, 'Chloe Martin', 'chloe@lumiere.ae', '+971503330006', '$2b$10$L0OiFaE6ld84l50jW9GMcOkl13uQaHjZLO0M/NwsaslTzPcNX9sHO', 'staff', 'https://images.pexels.com/photos/8834020/pexels-photo-8834020.jpeg?auto=compress&cs=tinysrgb&w=600', 'Colour Specialist', 'London-trained colourist. Blonde & balayage queen.', 'color,hair', 2, '', '', NULL, '10:00', '22:00', false, false, 4.8, 0, 'Silver', '', '', true, '2026-12-05 14:48:27.337005', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (6, 'Layla Mansour', 'staff@lumiere.ae', '+971503330001', '$2b$10$Y6BBSmrYJC7HczpowmbAd.nsoDjx47F1kTPGQ3FLscLWS5JfaJfVm', 'staff', 'https://images.pexels.com/photos/3993458/pexels-photo-3993458.jpeg?auto=compress&cs=tinysrgb&w=600', 'Senior Hair Stylist', 'Keratin & balayage specialist, 12 years in Dubai''s top salons.', 'hair,color,treatments', 1, '', '', 35, '10:00', '22:00', false, true, 4.9, 0, 'Silver', '', '', true, '2026-12-05 14:48:27.337005', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (16, 'Aisha Al Falasi', 'aisha@example.com', '+971504440002', '$2b$10$wZRMIemWnKOFQNccWNySmOtMcLHv5qRDNa6ATlNkJAVEHo8cxFS5W', 'customer', '', '', '', '', NULL, 'Villa 12, Street 4, Emirates Hills', 'Emirates Hills', NULL, '10:00', '22:00', false, false, 4.9, 5100, 'Black', '', '', true, '2026-12-05 14:48:27.728175', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (18, 'Olivia Brown', 'olivia@example.com', '+971504440004', '$2b$10$Ebp3eR.Y.QwCG/QDc0HZkOgRq1VtC2wnIX08rOEXTETEbbWzz8Mb6', 'customer', '', '', '', '', NULL, 'Shoreline Apt 9, Palm Jumeirah', 'Palm Jumeirah', NULL, '10:00', '22:00', false, false, 4.9, 1800, 'Platinum', '', '', true, '2026-12-05 14:48:27.728175', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (19, 'Hanna Schmidt', 'hanna@example.com', '+971504440005', '$2b$10$ejKF1ftLMAJ2yOgB6yXZQeNH3npHUG7pOQll023q4/p9rYkbos5Ta', 'customer', '', '', '', '', NULL, 'Belgravia 3, JVC', 'JVC', NULL, '10:00', '22:00', false, false, 4.9, 300, 'Silver', '', '', true, '2026-12-05 14:48:27.728175', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (17, 'Mei Lin 林美', 'mei@example.com', '+971504440003', '$2b$10$wizlcM6TgQdAFCVEt0A4vOM/hFd8gKuXBoV0zTrXqNqFo8loCa36e', 'customer', '', '', '', '', NULL, 'Executive Towers B, 2201', 'Business Bay', NULL, '10:00', '22:00', false, false, 4.9, 1007, 'Gold', '', '', true, '2026-12-05 14:48:27.728175', '[]', true);
INSERT INTO public.users (id, name, email, phone, password_hash, role, avatar, title, bio, skills, partner_id, address, area, commission_rate, work_start, work_end, auto_shift, on_duty, rating, points, tier, birthday, notes, active, created_at, photos, show_on_home) VALUES (15, 'Sarah Williams', 'customer@lumiere.ae', '+971504440001', '$2b$10$yHDw8T.dVrqRmVrw8xyJd.8QcifUbEaBVHoY8JNnR.rr.1k6keBNO', 'customer', '', '', '', '', NULL, 'Marina Gate 2, Apt 1804, Dubai Marina', 'Dubai Marina', NULL, '10:00', '22:00', false, false, 4.9, 4397, 'Black', '1992-06-14', 'Prefers Layla. Sensitive scalp.', true, '2026-12-05 14:48:27.728175', '[]', true);


--
-- Data for Name: voice_calls; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: warehouses; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.warehouses (id, name, partner_id, location) VALUES (1, 'Central Warehouse · Al Quoz', NULL, 'Al Quoz Industrial 3, Warehouse 17');
INSERT INTO public.warehouses (id, name, partner_id, location) VALUES (2, 'Flagship Store Room', 1, 'Boulevard Plaza B1');
INSERT INTO public.warehouses (id, name, partner_id, location) VALUES (3, 'Rose Gold Store Room', 2, 'Marina Walk Shop 12');


--
-- Name: attendance_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.attendance_id_seq', 40, true);


--
-- Name: banners_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.banners_id_seq', 5, true);


--
-- Name: booking_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.booking_items_id_seq', 85, true);


--
-- Name: bookings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.bookings_id_seq', 63, true);


--
-- Name: card_tx_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.card_tx_id_seq', 8, true);


--
-- Name: coupons_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.coupons_id_seq', 29, true);


--
-- Name: inventory_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.inventory_items_id_seq', 24, true);


--
-- Name: member_cards_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.member_cards_id_seq', 4, true);


--
-- Name: messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.messages_id_seq', 7, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_id_seq', 238, true);


--
-- Name: partners_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.partners_id_seq', 7, true);


--
-- Name: push_subs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.push_subs_id_seq', 1, false);


--
-- Name: radio_groups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.radio_groups_id_seq', 17, true);


--
-- Name: radio_members_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.radio_members_id_seq', 36, true);


--
-- Name: radio_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.radio_messages_id_seq', 29, true);


--
-- Name: services_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.services_id_seq', 110, true);


--
-- Name: stock_movements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stock_movements_id_seq', 18, true);


--
-- Name: stock_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stock_requests_id_seq', 2, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 23, true);


--
-- Name: warehouses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.warehouses_id_seq', 3, true);


--
-- Name: attendance attendance_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_pkey PRIMARY KEY (id);


--
-- Name: banners banners_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT banners_pkey PRIMARY KEY (id);


--
-- Name: booking_items booking_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.booking_items
    ADD CONSTRAINT booking_items_pkey PRIMARY KEY (id);


--
-- Name: bookings bookings_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_code_unique UNIQUE (code);


--
-- Name: bookings bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_pkey PRIMARY KEY (id);


--
-- Name: card_tx card_tx_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.card_tx
    ADD CONSTRAINT card_tx_pkey PRIMARY KEY (id);


--
-- Name: coupons coupons_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_code_unique UNIQUE (code);


--
-- Name: coupons coupons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_pkey PRIMARY KEY (id);


--
-- Name: inventory_items inventory_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_items
    ADD CONSTRAINT inventory_items_pkey PRIMARY KEY (id);


--
-- Name: member_cards member_cards_code_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member_cards
    ADD CONSTRAINT member_cards_code_unique UNIQUE (code);


--
-- Name: member_cards member_cards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member_cards
    ADD CONSTRAINT member_cards_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: partners partners_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partners
    ADD CONSTRAINT partners_pkey PRIMARY KEY (id);


--
-- Name: push_subs push_subs_endpoint_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.push_subs
    ADD CONSTRAINT push_subs_endpoint_unique UNIQUE (endpoint);


--
-- Name: push_subs push_subs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.push_subs
    ADD CONSTRAINT push_subs_pkey PRIMARY KEY (id);


--
-- Name: radio_groups radio_groups_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.radio_groups
    ADD CONSTRAINT radio_groups_pkey PRIMARY KEY (id);


--
-- Name: radio_members radio_members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.radio_members
    ADD CONSTRAINT radio_members_pkey PRIMARY KEY (id);


--
-- Name: radio_messages radio_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.radio_messages
    ADD CONSTRAINT radio_messages_pkey PRIMARY KEY (id);


--
-- Name: services services_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: settings settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_pkey PRIMARY KEY (key);


--
-- Name: stock_movements stock_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_pkey PRIMARY KEY (id);


--
-- Name: stock_requests stock_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_requests
    ADD CONSTRAINT stock_requests_pkey PRIMARY KEY (id);


--
-- Name: translations translations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.translations
    ADD CONSTRAINT translations_pkey PRIMARY KEY (id);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: voice_calls voice_calls_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.voice_calls
    ADD CONSTRAINT voice_calls_pkey PRIMARY KEY (id);


--
-- Name: warehouses warehouses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouses
    ADD CONSTRAINT warehouses_pkey PRIMARY KEY (id);


--
-- PostgreSQL database dump complete
--

\unrestrict MI8ah3VlmdKlpMODgazgQnh6Z84A2qL5SEOfftmribsk5UlaOKcdgZur4eK0kQv

-- Lumière: schema + demo data. Restore with:
--   createdb lumiere && psql lumiere < lumiere-data.sql

