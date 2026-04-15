import { Navigate, Route, Routes } from "react-router-dom";
import { PostPage } from "./pages/PostPage/PostPage";
import { PostsPage } from "./pages/PostsPage/PostsPage";
import styles from "./App.module.css";

export function App() {
  return (
    <main className={styles.app}>
      <Routes>
        <Route path="/" element={<Navigate to="/posts?page=1" replace />} />
        <Route path="/posts" element={<PostsPage />} />
        <Route path="/posts/:postId" element={<PostPage />} />
      </Routes>
    </main>
  );
}
