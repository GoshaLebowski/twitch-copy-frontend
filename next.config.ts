import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/libs/i18n/request.ts')

const nextConfig: NextConfig = {
	reactStrictMode: true,
	images: {
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'a36faa92-85aa-4e05-b3cc-85acc048c39e.selstorage.ru'
			}
		]
	},
	devIndicators: false
}

export default withNextIntl(nextConfig)