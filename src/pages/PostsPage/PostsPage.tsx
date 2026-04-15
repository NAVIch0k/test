import { useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getPostsPage } from "../../api/postsApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import { DEFAULT_PAGE, getPageCount, getVisiblePages, parsePage, POSTS_PER_PAGE } from "../../utils/pagination";
import styles from "./PostsPage.module.css";

export function PostsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = parsePage(searchParams.get("page"));
  const requestPosts = useCallback(
    (signal: AbortSignal) => getPostsPage(currentPage, POSTS_PER_PAGE, signal),
    [currentPage],
  );
  const postsState = useAsyncData(requestPosts);

  function setPage(page: number) {
    setSearchParams({ page: String(page) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>JSONPlaceholder</p>
          <h1 className={styles.title}>Посты</h1>
        </div>
        <p className={styles.description}>По 10 записей на странице, данные загружаются через `_limit` и `_page`.</p>
      </header>

      {postsState.status === "loading" && <p className={styles.status}>Загружаем посты...</p>}

      {postsState.status === "error" && (
        <div className={styles.error} role="alert">
          {postsState.error}
        </div>
      )}

      {postsState.status === "success" && (
        <>
          <ul className={styles.postsList}>
            {postsState.data.posts.map((post) => (
              <li className={styles.postItem} key={post.id}>
                <Link className={styles.postLink} to={`/posts/${post.id}`} state={{ fromPage: currentPage }}>
                  <span className={styles.postNumber}>#{post.id}</span>
                  <span className={styles.postTitle}>{post.title}</span>
                </Link>
                <p className={styles.postBody}>{post.body}</p>
              </li>
            ))}
          </ul>

          <Pagination
            currentPage={currentPage}
            pageCount={getPageCount(postsState.data.totalCount, POSTS_PER_PAGE)}
            onPageChange={setPage}
          />
        </>
      )}
    </section>
  );
}

interface PaginationProps {
  currentPage: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

function Pagination({ currentPage, pageCount, onPageChange }: PaginationProps) {
  const pages = getVisiblePages(currentPage, pageCount);
  const isFirstPage = currentPage <= DEFAULT_PAGE;
  const isLastPage = currentPage >= pageCount;

  return (
    <nav className={styles.pagination} aria-label="Пагинация постов">
      <button
        className={styles.paginationButton}
        type="button"
        disabled={isFirstPage}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Назад
      </button>

      {pages.map((page) => (
        <button
          className={page === currentPage ? styles.activePageButton : styles.paginationButton}
          type="button"
          key={page}
          aria-current={page === currentPage ? "page" : undefined}
          onClick={() => onPageChange(page)}
        >
          {page}
        </button>
      ))}

      <button
        className={styles.paginationButton}
        type="button"
        disabled={isLastPage}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Вперед
      </button>
    </nav>
  );
}
