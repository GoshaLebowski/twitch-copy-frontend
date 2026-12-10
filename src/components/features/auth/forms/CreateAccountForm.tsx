'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { TurnstileInstance } from '@marsidev/react-turnstile'
import { CircleCheck } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'

import { AuthWrapper } from '@/components/features/auth/AuthWrapper'
import {
	Alert,
	AlertDescription,
	AlertTitle
} from '@/components/ui/common/Alert'
import { Button } from '@/components/ui/common/Button'
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel
} from '@/components/ui/common/Form'
import { Input } from '@/components/ui/common/Input'
import { TurnstileField } from '@/components/ui/elements/TurnstileField'

import { useCreateUserMutation } from '@/graphql/generated/output'

import {
	type TypeCreateAccountSchema,
	createAccountSchema
} from '@/schemas/auth/create-account.schema'

export function CreateAccountForm() {
	const t = useTranslations('auth.register')

	const [isSuccess, setIsSuccess] = useState(false)
	const turnstileRef = useRef<TurnstileInstance>(null)

	const form = useForm<TypeCreateAccountSchema>({
		resolver: zodResolver(createAccountSchema),
		defaultValues: {
			username: '',
			email: '',
			password: '',
			turnstileToken: ''
		}
	})

	const [create, { loading: isLoadingCreate }] = useCreateUserMutation({
		onCompleted() {
			setIsSuccess(true)
		},
		onError() {
			toast.error(t(`errorMessage`))
			turnstileRef.current?.reset()
			form.setValue('turnstileToken', '')
		}
	})

	const { isValid } = form.formState

	function onSubmit(data: TypeCreateAccountSchema) {
		void create({ variables: { data } })
	}

	return (
		<AuthWrapper
			heading={t(`heading`)}
			backButtonLabel={t(`backButtonLabel`)}
			backButtonHref={`/account/login`}
		>
			{isSuccess ? (
				<Alert>
					<CircleCheck className={`size-4`} />
					<AlertTitle>{t(`successAlertTitle`)}</AlertTitle>
					<AlertDescription>
						{t(`successAlertDescription`)}
					</AlertDescription>
				</Alert>
			) : (
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className={`grid gap-y-3`}
					>
						<FormField
							control={form.control}
							name={`username`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t(`usernameLabel`)}</FormLabel>
									<FormControl>
										<Input
											placeholder={`johndoe`}
											{...field}
											disabled={isLoadingCreate}
										/>
									</FormControl>
									<FormDescription>
										{t(`usernameDescription`)}
									</FormDescription>
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name={`email`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t(`emailLabel`)}</FormLabel>
									<FormControl>
										<Input
											placeholder={`john.doe@example.com`}
											{...field}
											disabled={isLoadingCreate}
										/>
									</FormControl>
									<FormDescription>
										{t(`emailDescription`)}
									</FormDescription>
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name={`password`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t(`passwordLabel`)}</FormLabel>
									<FormControl>
										<Input
											placeholder={`*********`}

											type={`password`}
											{...field}
											disabled={isLoadingCreate}
										/>
									</FormControl>
									<FormDescription>
										{t(`passwordDescription`)}
									</FormDescription>
								</FormItem>
							)}
						/>
						<TurnstileField
							control={form.control}
							turnstileRef={turnstileRef}
							disabled={isLoadingCreate}
						/>
						<Button
							className={`mt-2 w-full`}
							disabled={!isValid || isLoadingCreate}
						>
							{t(`submitButton`)}
						</Button>
					</form>
				</Form>
			)}
		</AuthWrapper>
	)
}
