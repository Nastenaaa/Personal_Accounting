import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";
import { useEffect, useRef } from "react";
import { setAuth } from "./slices/authSlice";
import { me } from "../api/auth/authApi";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

const useFetchUser = () => {
  const dispatch = useAppDispatch();
  const { token, user } = useAppSelector((state) => state.auth);

  const calledRef = useRef(false);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token || user || calledRef.current) return;
      calledRef.current = true;
      try {
        const userMe = await me();
        if (userMe) {
          dispatch(setAuth({ token: userMe.token, user: userMe.user }));
        }
      } finally {
        calledRef.current = false;
      }
    };
    fetchUser();
  }, [token, user, dispatch]);
};

export default useFetchUser;
