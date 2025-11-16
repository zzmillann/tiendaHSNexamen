import useGlobalState from "../globalState/stateGlobal";

export function getTokens() {
  const state = useGlobalState.getState();   
  return {
    accessToken: state.accessToken,
    refreshToken: state.refreshToken,
  };
}