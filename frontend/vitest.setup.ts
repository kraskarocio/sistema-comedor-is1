import * as matchers from '@testing-library/jest-dom/matchers';
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, expect } from 'vitest';

expect.extend(matchers);

interface EnvWindow extends Window {
  _env_?: { baseApiUrl: string };
}
const envWindow = window as EnvWindow;
if (!envWindow._env_) {
  envWindow._env_ = { baseApiUrl: 'http://localhost:3000/api' };
}


afterEach(() => cleanup());
