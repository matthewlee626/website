"use client";

import { Activity, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDownIcon, ArrowRightIcon, ArrowUpIcon, ColumnsIcon, Cross2Icon, GridIcon, MagnifyingGlassIcon, RowsIcon } from "@radix-ui/react-icons";
import { PageLayout } from "@/components/page-layout";
import { PageHeading } from "@/components/ui/page-heading";
import Shelf, { imageStyle, type ShelfBook } from "./shelf/shelf";
import styles from "./library.module.css";

const views = { shelf: ColumnsIcon, table: RowsIcon, covers: GridIcon };
type View = keyof typeof views;
type Field = "title" | "author";

function searchable(text: string) {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function Thumbnail({ book, large = false }: { book: ShelfBook; large?: boolean }) {
  const shape = book.window ?? book;
  return <span className={styles.thumb} style={{
    aspectRatio: `${shape.width} / ${shape.height}`,
    maxWidth: large ? `${190 * shape.width / shape.height}px` : undefined,
  }}>
    <Image src={book.cover} alt="" width={book.width} height={book.height} unoptimized style={imageStyle(book)} />
  </span>;
}

export default function Library({ books, initial = 6 }: { books: ShelfBook[]; initial?: number }) {
  const [view, setView] = useState<View>("shelf");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ field: Field; reverse: boolean }>({ field: "title", reverse: false });
  const [selection, setSelection] = useState({ index: initial, revision: 0 });
  const input = useRef<HTMLInputElement>(null);
  const shelfButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && event.target !== input.current) {
        event.preventDefault();
        input.current?.select();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  const terms = query.trim().split(/\s+/).map(searchable).filter(Boolean);
  const results = books.filter(book => {
    const text = searchable(`${book.title} ${book.author}`);
    return terms.every(term => text.includes(term));
  }).sort((a, b) => a[sort.field].localeCompare(b[sort.field], "en", { sensitivity: "base", numeric: true }) * (sort.reverse ? -1 : 1));

  function changeView(next: View) {
    if (next === "shelf") setQuery("");
    setView(next);
    window.scrollTo(0, 0);
  }

  function openBook(book: ShelfBook) {
    setSelection({ index: books.indexOf(book), revision: selection.revision + 1 });
    changeView("shelf");
    shelfButton.current?.focus({ preventScroll: true });
  }

  return <PageLayout>
    <header className={styles.toolbar}>
      <div className={styles.heading}>
        <PageHeading>library</PageHeading>
        <span aria-live="polite">{terms.length ? `${results.length} of ` : ""}{books.length} books</span>
      </div>
      <div className={styles.search}>
        <MagnifyingGlassIcon width={19} height={19} />
        <input ref={input} aria-label="Search by title or author" placeholder="search by title or author" value={query}
          onChange={event => {
            if (view === "shelf" && event.target.value) setView("table");
            setQuery(event.target.value);
            window.scrollTo(0, 0);
          }}
          onKeyDown={event => {
            if (event.key === "Escape") { setQuery(""); input.current?.blur(); }
            if (event.key === "Enter" && query.trim() && results.length) openBook(results[0]);
          }} />
        {query ? <button aria-label="Clear search" onClick={() => { setQuery(""); input.current?.focus(); }}><Cross2Icon /></button> : <kbd>/</kbd>}
      </div>
      <div className={styles.views} role="group" aria-label="Library view">
        {(Object.keys(views) as View[]).map(name => {
          const Icon = views[name];
          return <button key={name} ref={name === "shelf" ? shelfButton : undefined} aria-label={name} aria-current={view === name ? "true" : undefined} onClick={() => changeView(name)}>
            <Icon /><span>{name}</span>
          </button>;
        })}
      </div>
    </header>
    <Activity mode={view === "shelf" ? "visible" : "hidden"}>
      <Shelf key={selection.revision} books={books} initial={selection.index} />
    </Activity>
    {view !== "shelf" && <div className={styles.catalog}>
      {!results.length ? <div className={styles.empty}>
        <p>no books found</p><button onClick={() => { setQuery(""); input.current?.focus(); }}>clear search</button>
      </div> : view === "table" ? <table className={styles.table}>
        <thead><tr>
          <th aria-label="Cover" />
          {(["title", "author"] as const).map(field => <th key={field} scope="col" aria-sort={sort.field !== field ? "none" : sort.reverse ? "descending" : "ascending"}>
            <button onClick={() => setSort({ field, reverse: sort.field === field && !sort.reverse })}>{field}
              {sort.field === field && (sort.reverse ? <ArrowDownIcon /> : <ArrowUpIcon />)}
            </button>
          </th>)}
          <th aria-label="Open on shelf" />
        </tr></thead>
        <tbody>{results.map(book => <tr key={book.slug}>
          <td><Thumbnail book={book} /></td>
          <td><button onClick={() => openBook(book)}>{book.title}</button></td>
          <td>{book.author}</td><td><ArrowRightIcon /></td>
        </tr>)}</tbody>
      </table> : <div className={styles.grid}>
        {results.map(book => <button key={book.slug} onClick={() => openBook(book)}>
          <Thumbnail book={book} large />
          <span>{book.title}</span><small>{book.author}</small>
        </button>)}
      </div>}
    </div>}
  </PageLayout>;
}
