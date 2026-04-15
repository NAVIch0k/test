import { useEffect, useState } from "react";

type AsyncIdleState = {
  status: "idle";
};

type AsyncLoadingState = {
  status: "loading";
};

type AsyncSuccessState<TData> = {
  status: "success";
  data: TData;
};

type AsyncErrorState = {
  status: "error";
  error: string;
};

export type AsyncState<TData> =
  | AsyncIdleState
  | AsyncLoadingState
  | AsyncSuccessState<TData>
  | AsyncErrorState;

function getErrorMessage(error: unknown): string {
  if (error instanceof DOMException && error.name === "AbortError") {
    return "Запрос отменен";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Неизвестная ошибка";
}

export function useAsyncData<TData>(
  request: (signal: AbortSignal) => Promise<TData>,
): AsyncState<TData> {
  const [state, setState] = useState<AsyncState<TData>>({ status: "idle" });

  useEffect(() => {
    const controller = new AbortController();

    setState({ status: "loading" });

    request(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", data });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ status: "error", error: getErrorMessage(error) });
        }
      });

    return () => {
      controller.abort();
    };
  }, [request]);

  return state;
}
