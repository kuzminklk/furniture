type IconProps = {
	size?: number;
	className?: string;
};

export function ArrowRightIcon({size = 16, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<path
				d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
				stroke="currentColor"
				strokeWidth="1.35"
				strokeLinecap="square"
			/>
		</svg>
	);
}

export function ArrowUpRightIcon({size = 15, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<path
				d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
				stroke="currentColor"
				strokeWidth="1.4"
				strokeLinecap="square"
			/>
		</svg>
	);
}

export function SearchIcon({size = 17, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 20 20"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.4" />
			<path
				d="M13.5 13.5L17.5 17.5"
				stroke="currentColor"
				strokeWidth="1.4"
				strokeLinecap="square"
			/>
		</svg>
	);
}

export function BagIcon({size = 17, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 20 20"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<path d="M4 6.5H16L17 17.5H3L4 6.5Z" stroke="currentColor" strokeWidth="1.4" />
			<path
				d="M7 6.5V5C7 3.343 8.343 2 10 2C11.657 2 13 3.343 13 5V6.5"
				stroke="currentColor"
				strokeWidth="1.4"
			/>
		</svg>
	);
}

export function SlidersIcon({size = 16, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 20 20"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<path d="M3 5H17M3 10H17M3 15H17" stroke="currentColor" strokeWidth="1.4" />
			<circle
				cx="7"
				cy="5"
				r="1.75"
				fill="var(--bg)"
				stroke="currentColor"
				strokeWidth="1.4"
			/>
			<circle
				cx="13"
				cy="10"
				r="1.75"
				fill="var(--bg)"
				stroke="currentColor"
				strokeWidth="1.4"
			/>
			<circle
				cx="8"
				cy="15"
				r="1.75"
				fill="var(--bg)"
				stroke="currentColor"
				strokeWidth="1.4"
			/>
		</svg>
	);
}

export function PlusIcon({size = 14, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<path d="M8 2.5V13.5M2.5 8H13.5" stroke="currentColor" strokeWidth="1.5" />
		</svg>
	);
}

export function MinusIcon({size = 14, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<path d="M2.5 8H13.5" stroke="currentColor" strokeWidth="1.5" />
		</svg>
	);
}

export function CloseIcon({size = 16, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<path
				d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
				stroke="currentColor"
				strokeWidth="1.45"
			/>
		</svg>
	);
}

export function CheckIcon({size = 16, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" strokeWidth="1.6" />
		</svg>
	);
}

export function CmsGridIcon({size = 16, className}: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 20 20"
			fill="none"
			className={className}
			aria-hidden="true"
		>
			<rect x="3" y="3" width="6" height="6" stroke="currentColor" strokeWidth="1.4" />
			<rect x="11" y="3" width="6" height="6" stroke="currentColor" strokeWidth="1.4" />
			<rect x="3" y="11" width="6" height="6" stroke="currentColor" strokeWidth="1.4" />
			<rect x="11" y="11" width="6" height="6" stroke="currentColor" strokeWidth="1.4" />
		</svg>
	);
}
