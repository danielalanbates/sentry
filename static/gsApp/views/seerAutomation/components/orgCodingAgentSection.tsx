import {useMemo} from 'react';

import {Tag} from '@sentry/scraps/badge';
import {CompactSelect} from '@sentry/scraps/compactSelect';
import {Flex, Stack} from '@sentry/scraps/layout';
import {ExternalLink, Link} from '@sentry/scraps/link';
import {Text} from '@sentry/scraps/text';

import {useCodingAgentIntegrations} from 'sentry/components/events/autofix/useAutofix';
import FormField from 'sentry/components/forms/formField';
import Panel from 'sentry/components/panels/panel';
import PanelBody from 'sentry/components/panels/panelBody';
import PanelHeader from 'sentry/components/panels/panelHeader';
import Placeholder from 'sentry/components/placeholder';
import {t, tct} from 'sentry/locale';
import {PluginIcon} from 'sentry/plugins/components/pluginIcon';
import useOrganization from 'sentry/utils/useOrganization';

const KNOWN_PROVIDERS = [
  {
    provider: 'cursor',
    name: 'Cursor',
    description: t(
      'Hand off root cause analysis to Cursor Cloud Agent for code changes.'
    ),
    requiresPerUserSetup: false,
  },
  {
    provider: 'github-copilot',
    name: 'GitHub Copilot',
    description: t(
      'Hand off root cause analysis to GitHub Copilot coding agent. Requires per-user setup.'
    ),
    requiresPerUserSetup: true,
  },
];

export default function OrgCodingAgentSection() {
  const organization = useOrganization();
  const {data, isLoading} = useCodingAgentIntegrations();

  const installedProviders = useMemo(
    () => new Set(data?.integrations.map(i => i.provider) ?? []),
    [data]
  );

  const automationEligibleIntegrations = useMemo(
    () => data?.integrations.filter(i => !i.requires_identity) ?? [],
    [data]
  );

  const defaultOptions = useMemo(
    () => [
      {value: null as string | null, label: t('Seer (default)')},
      ...automationEligibleIntegrations.map(i => ({
        value: i.id,
        label: i.name,
        leadingItems: <PluginIcon pluginId={i.provider} size={16} />,
      })),
    ],
    [automationEligibleIntegrations]
  );

  return (
    <Panel>
      <PanelHeader>{t('Coding Agents')}</PanelHeader>
      <PanelBody>
        <FormField
          name="availableProviders"
          label={t('Available Providers')}
          help={tct(
            'Install coding agent integrations to use them for automated fixes. [docsLink:Read the docs] to learn more.',
            {
              docsLink: (
                <ExternalLink href="https://docs.sentry.io/product/ai-in-sentry/" />
              ),
            }
          )}
          inline={false}
          flexibleControlStateSize
          disabled
        >
          {() =>
            isLoading ? (
              <Placeholder height="72px" />
            ) : (
              <Stack gap="sm">
                {KNOWN_PROVIDERS.map(p => (
                  <Flex key={p.provider} align="center" gap="md">
                    <PluginIcon pluginId={p.provider} />
                    <Flex direction="column" flex="1">
                      <Flex align="center" gap="xs">
                        <Text bold>{p.name}</Text>
                        {p.requiresPerUserSetup && (
                          <Tag variant="muted">{t('Per-user setup')}</Tag>
                        )}
                      </Flex>
                      <Text variant="muted" size="sm">
                        {p.description}
                      </Text>
                    </Flex>
                    {installedProviders.has(p.provider) && (
                      <Tag variant="success">{t('Installed')}</Tag>
                    )}
                  </Flex>
                ))}
              </Stack>
            )
          }
        </FormField>

        <FormField
          name="defaultCodingAgentIntegrationId"
          label={t('Default Coding Agent for New Projects')}
          help={tct(
            'New projects will use this coding agent by default. You can override this per-project in [link:project settings].',
            {link: <Link to={`/settings/${organization.slug}/seer/projects/`} />}
          )}
          inline={false}
          flexibleControlStateSize
          disabled
        >
          {() => (
            <CompactSelect
              value={null}
              onChange={() => {
                // TODO: wire to org field
              }}
              options={defaultOptions}
              disabled={isLoading}
            />
          )}
        </FormField>
      </PanelBody>
    </Panel>
  );
}
