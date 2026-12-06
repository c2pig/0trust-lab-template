import {
  createBaseLabApp,
  verifyRouterSecret,
  type StateStore
} from '@c2pig/lab-runtime';
import { onRequestPost as actionPost, type TemplateLabEnv } from './routes/action';

export { verifyRouterSecret };

export function createCloudRunApp(options?: {
  env?: TemplateLabEnv;
  kv?: StateStore;
}) {
  return createBaseLabApp<TemplateLabEnv>({
    labSlug: 'template-lab',
    env: options?.env,
    kv: options?.kv,
    registerRoutes: (app, wrap) => {
      app.post('/api/template-lab/action', wrap(actionPost));
    }
  });
}
