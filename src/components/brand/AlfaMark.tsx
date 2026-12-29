export default function AlfaMark({size = 24, className}: {size?: number; className?: string}) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 28 28"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className={className}
			aria-hidden="true"
		>
			<path
				d="M4.5 24V12.5C4.5 7.253 8.753 3 14 3C19.247 3 23.5 7.253 23.5 12.5V24"
				stroke="currentColor"
				strokeWidth="1.65"
				strokeLinecap="square"
			/>
			<path
				d="M9.5 24V14.2C9.5 11.328 11.515 9 14 9C16.485 9 18.5 11.328 18.5 14.2V24"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="square"
			/>
			<line x1="9.5" y1="18.2" x2="18.5" y2="18.2" stroke="var(--accent)" strokeWidth="1.5" />
		</svg>
	);
}
