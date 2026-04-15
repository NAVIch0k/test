import { useCallback } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getPost } from "../../api/postsApi";
import { useAsyncData } from "../../hooks/useAsyncData";
import { DEFAULT_PAGE, parsePage } from "../../utils/pagination";
import styles from "./PostPage.module.css";

interface PostLocationState {
  fromPage?: number;
}

function getBackPage(state: unknown): number {
  if (!state || typeof state !== "object" || !("fromPage" in state)) {
    return DEFAULT_PAGE;
  }

  const value = (state as PostLocationState).fromPage;

  return typeof value === "number" ? parsePage(String(value)) : DEFAULT_PAGE;
}

export function PostPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const numericPostId = Number(postId);
  const isValidPostId = Number.isInteger(numericPostId) && numericPostId > 0;
  const backPage = getBackPage(location.state);
  const requestPost = useCallback(
    (signal: AbortSignal) => {
      if (!isValidPostId) {
        return Promise.reject(new Error("Некорректный идентификатор поста"));
      }

      return getPost(numericPostId, signal);
    },
    [numericPostId, isValidPostId],
  );
  const postState = useAsyncData(requestPost);

  function goBack() {
    navigate(`/posts?page=${backPage}`);
  }

  return (
    <section className={styles.page}>
      <button className={styles.backButton} type="button" onClick={goBack}>
        Вернуться к странице {backPage}
      </button>

      {postState.status === "loading" && <p className={styles.status}>Загружаем пост...</p>}

      {postState.status === "error" && (
        <div className={styles.error} role="alert">
          <p>{postState.error}</p>
          <Link className={styles.link} to={`/posts?page=${backPage}`}>
            К списку постов
          </Link>
        </div>
      )}

      {postState.status === "success" && (
        <article className={styles.article}>
          <p className={styles.meta}>Пост #{postState.data.id}</p>
          <h1 className={styles.title}>{postState.data.title}</h1>
          <p className={styles.body}>{postState.data.body}</p>
          <p className={styles.author}>Автор: пользователь {postState.data.userId}</p>
        </article>
      )}
    </section>
  );
}
