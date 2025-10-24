import { Redirect, Route, Switch } from 'wouter';

import { getRoutesForState } from '@/routes';
import { DecodedToken, useDecodedToken, useToken } from '@/services/TokenContext';

export const Navigation = () => {
  const [tokenState] = useToken();

  const maybeDecodedToken = useDecodedToken();
	const decodedToken: DecodedToken | undefined = tokenState.state === 'LOGGED_IN' ? maybeDecodedToken ?? undefined:undefined;

  const routes = getRoutesForState(tokenState, decodedToken);

  return (
    <Switch>
      {routes.map((route) =>
        route.redirectIfNotAllowed ? (
          <Route key={route.path} path={route.path}>
            <Redirect href={route.redirectIfNotAllowed} />
          </Route>
        ) : (
          <Route key={route.path} path={route.path}>
            {route.component}
          </Route>
        ),
      )}
    </Switch>
  );
};
