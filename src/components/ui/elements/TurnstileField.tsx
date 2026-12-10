'use client'

import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile'
import type { RefObject } from 'react'
import type { Control, FieldValues, Path } from 'react-hook-form'

import {
	FormControl,
	FormField,
	FormItem,
	FormMessage
} from '@/components/ui/common/Form'

import { CLOUDFLARE_SITE_KEY } from '@/libs/constants/url.constants'

interface TurnstileFieldProps<T extends FieldValues> {
	name?: Path<T>
	control: Control<T>
	turnstileRef: RefObject<TurnstileInstance | null>
	disabled?: boolean
}

export function TurnstileField<T extends FieldValues>({
	name = 'turnstileToken' as Path<T>,
	control,
	turnstileRef,
	disabled
}: TurnstileFieldProps<T>) {
	return (
		<FormField
			control={control}
			name={name}
			render={({ field }) => (
				<FormItem>
					<FormControl>
						<div className={`flex justify-center`}>
							<Turnstile
								ref={turnstileRef}
								siteKey={CLOUDFLARE_SITE_KEY!}
								onSuccess={token => field.onChange(token)}
								onExpire={() => field.onChange('')}
								onError={() => field.onChange('')}
								options={{ theme: 'auto' }}
							/>
						</div>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	)
}
