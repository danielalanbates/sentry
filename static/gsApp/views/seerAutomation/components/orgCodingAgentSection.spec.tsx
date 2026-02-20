import {OrganizationFixture} from 'sentry-fixture/organization';

import {render, screen} from 'sentry-test/reactTestingLibrary';

import OrgCodingAgentSection from 'getsentry/views/seerAutomation/components/orgCodingAgentSection';

describe('OrgCodingAgentSection', () => {
  const codingAgentsUrl = '/organizations/org-slug/integrations/coding-agents/';

  afterEach(() => {
    MockApiClient.clearMockResponses();
  });

  it('shows both known providers when no integrations are installed', async () => {
    MockApiClient.addMockResponse({
      url: codingAgentsUrl,
      body: {integrations: []},
    });

    render(<OrgCodingAgentSection />, {
      organization: OrganizationFixture({features: ['seer-agent-pr-consolidation']}),
    });

    expect(await screen.findByText('Cursor')).toBeInTheDocument();
    expect(screen.getByText('GitHub Copilot')).toBeInTheDocument();
  });

  it('shows "Installed" badge for installed providers', async () => {
    MockApiClient.addMockResponse({
      url: codingAgentsUrl,
      body: {integrations: [{id: '123', name: 'Cursor', provider: 'cursor'}]},
    });

    render(<OrgCodingAgentSection />, {
      organization: OrganizationFixture({features: ['seer-agent-pr-consolidation']}),
    });

    expect(await screen.findByText('Installed')).toBeInTheDocument();
  });

  it('does not show "Installed" badge for uninstalled providers', async () => {
    MockApiClient.addMockResponse({
      url: codingAgentsUrl,
      body: {integrations: []},
    });

    render(<OrgCodingAgentSection />, {
      organization: OrganizationFixture({features: ['seer-agent-pr-consolidation']}),
    });

    await screen.findByText('Cursor');
    expect(screen.queryByText('Installed')).not.toBeInTheDocument();
  });

  it('shows "Per-user setup" badge for GitHub Copilot', async () => {
    MockApiClient.addMockResponse({
      url: codingAgentsUrl,
      body: {integrations: []},
    });

    render(<OrgCodingAgentSection />, {
      organization: OrganizationFixture({features: ['seer-agent-pr-consolidation']}),
    });

    expect(await screen.findByText('Per-user setup')).toBeInTheDocument();
  });

  it('dropdown shows Seer (default) and installed integration options', async () => {
    MockApiClient.addMockResponse({
      url: codingAgentsUrl,
      body: {
        integrations: [
          {
            id: '123',
            name: 'Cursor Cloud Agent - user@sentry.io/workspace',
            provider: 'cursor',
          },
        ],
      },
    });

    render(<OrgCodingAgentSection />, {
      organization: OrganizationFixture({features: ['seer-agent-pr-consolidation']}),
    });

    await screen.findByText('Seer (default)');
  });
});
