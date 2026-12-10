'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { TurnstileInstance } from '@marsidev/react-turnstile'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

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
import {
	InputOTP,
	InputOTPGroup,
	InputOTPSlot
} from '@/components/ui/common/InputOTP'
import { TurnstileField } from '@/components/ui/elements/TurnstileField'

import { useLoginUserMutation } from '@/graphql/generated/output'

import { useAuth } from '@/hooks/useAuth'

import { type TypeLoginSchema, loginSchema } from '@/schemas/auth/login.schema'

import { AuthWrapper } from '../AuthWrapper'

export function LoginForm() {
	const t = useTranslations('auth.login')

	const { auth } = useAuth()

	const router = useRouter()

	const [isShowTwoFactor, setIsShowTwoFactor] = useState(false)
	const turnstileRef = useRef<TurnstileInstance>(null)

	const form = useForm<TypeLoginSchema>({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			login: '',
			password: '',
			turnstileToken: ''
		}
	})

	const [login, { loading: isLoadingLogin }] = useLoginUserMutation({
		onCompleted(data) {
			if (data.loginUser.message) {
				setIsShowTwoFactor(true)
				turnstileRef.current?.reset()
				form.setValue('turnstileToken', '')
			} else {
				auth()
				toast.success(t(`successMessage`))
				router.push(`/dashboard/settings`)
			}
		},
		onError() {
			toast.error(t('errorMessage'))
			turnstileRef.current?.reset()
			form.setValue('turnstileToken', '')
		}
	})

	const { isValid } = form.formState

	function onSubmit(data: TypeLoginSchema) {
		void login({ variables: { data } })
	}

	return (
		<AuthWrapper
			heading={t(`heading`)}
			backButtonLabel={t(`backButtonLabel`)}
			backButtonHref={`/account/create`}
		>
			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className={`grid gap-y-3`}
				>
					{isShowTwoFactor ? (
						<div className={`grid gap-y-3`}>
							<FormField
								control={form.control}
								name={`pin`}
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t(`pinLabel`)}</FormLabel>
										<FormControl>
											<InputOTP maxLength={6} {...field}>
												<InputOTPGroup>
													<InputOTPSlot index={0} />
													<InputOTPSlot index={1} />
													<InputOTPSlot index={2} />
													<InputOTPSlot index={3} />
													<InputOTPSlot index={4} />
													<InputOTPSlot index={5} />
												</InputOTPGroup>
											</InputOTP>
										</FormControl>
										<FormDescription>
											{t(`pinDescription`)}
										</FormDescription>
									</FormItem>
								)}
							/>
							<TurnstileField
								control={form.control}
								turnstileRef={turnstileRef}
							/>
						</div>
					) : (
						<>
							<FormField
								control={form.control}
								name={`login`}
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t(`loginLabel`)}</FormLabel>
										<FormControl>
											<Input
												placeholder={`johndoe`}
												disabled={isLoadingLogin}
												{...field}
											/>
										</FormControl>
										<FormDescription>
											{t(`loginDescription`)}
										</FormDescription>
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name={`password`}
								render={({ field }) => (
									<FormItem>
										<div
											className={`flex items-center justify-between`}
										>
											<FormLabel>
												{t(`passwordLabel`)}
											</FormLabel>
											<Link
												href={`/account/recovery`}
												className={`ml-auto inline-block text-sm`}
											>
												{t(`forgotPassword`)}
											</Link>
										</div>
										<FormControl>
											<Input
												placeholder={`********`}
												type={`password`}
												disabled={isLoadingLogin}
												{...field}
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
								disabled={isLoadingLogin}
							/>
						</>
					)}
					<Button
						className={`mt-2 w-full`}
						disabled={!isValid || isLoadingLogin}
					>
						{t(`submitButton`)}
					</Button>
				</form>
			</Form>
		</AuthWrapper>
	)
}
