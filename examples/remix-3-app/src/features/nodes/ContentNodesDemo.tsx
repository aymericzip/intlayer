import { useIntlayer } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';
import { ContentNodesPlayground } from './public/ContentNodesPlayground';

/** The controls in the browser, the content nodes on the server. */
export const ContentNodesDemo = (_handle: Handle) => () => {
  const { controls } = useIntlayer('content-nodes');

  return (
    <ContentNodesPlayground
      resultsUrl={getDemoFrameUrl(routes.demos.contentNodes.href())}
      labels={{
        count: controls.count,
        decrement: controls.decrement,
        increment: controls.increment,
        name: controls.name,
        online: controls.online,
        gender: controls.gender,
        status: controls.status,
        genders: {
          male: controls.genders.male,
          female: controls.genders.female,
          fallback: controls.genders.fallback,
        },
      }}
    />
  );
};
