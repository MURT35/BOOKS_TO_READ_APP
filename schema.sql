--
-- PostgreSQL database dump
--

\restrict dOrvQTcNK3rEyrwikKIKDKFN7zxKcoWq3aF6Wp8GTBmobhubWV8cFa5dgzamtDj

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

-- Started on 2026-12-04 20:58:26

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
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
-- TOC entry 228 (class 1259 OID 16427)
-- Name: books; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.books (
    book_id integer NOT NULL,
    title character varying(255) NOT NULL,
    date_added timestamp with time zone DEFAULT now() NOT NULL,
    category character varying(100) NOT NULL,
    description text,
    cover character varying(255)
);


ALTER TABLE public.books OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 16426)
-- Name: books_book_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.books ALTER COLUMN book_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.books_book_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 229 (class 1259 OID 16439)
-- Name: reading_status; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reading_status (
    user_id integer NOT NULL,
    book_id integer NOT NULL,
    status character varying(20) NOT NULL,
    CONSTRAINT reading_status_status_check CHECK (((status)::text = ANY ((ARRAY['read'::character varying, 'want-to-read'::character varying])::text[])))
);


ALTER TABLE public.reading_status OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 16414)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(60) NOT NULL,
    role character varying(20) NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['admin'::character varying, 'user'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16413)
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.users ALTER COLUMN user_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 4918 (class 2606 OID 16438)
-- Name: books books_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_pkey PRIMARY KEY (book_id);


--
-- TOC entry 4920 (class 2606 OID 16447)
-- Name: reading_status reading_status_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reading_status
    ADD CONSTRAINT reading_status_pkey PRIMARY KEY (user_id, book_id);


--
-- TOC entry 4914 (class 2606 OID 16425)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 4916 (class 2606 OID 16423)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 4921 (class 2606 OID 16453)
-- Name: reading_status reading_status_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reading_status
    ADD CONSTRAINT reading_status_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(book_id) ON DELETE CASCADE;


--
-- TOC entry 4922 (class 2606 OID 16448)
-- Name: reading_status reading_status_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reading_status
    ADD CONSTRAINT reading_status_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


-- Completed on 2026-12-04 20:58:26

--
-- PostgreSQL database dump complete
--

\unrestrict dOrvQTcNK3rEyrwikKIKDKFN7zxKcoWq3aF6Wp8GTBmobhubWV8cFa5dgzamtDj

