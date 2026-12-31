import { FormEvent, useId, useState } from 'react';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
	Box,
	Button,
	Drawer,
	FormControl,
	FormLabel,
	IconButton,
	InputAdornment,
	Stack,
	TextField,
} from '@mui/material';

import { ProductCategory, ProductType } from '../../enums/product.enum';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { ProductsInquiry } from '../../types/product/product.input';
import { useTranslation } from '../../i18n';

interface FilterType {
	searchFilter: ProductsInquiry;
	updateSearchFilter: (input: ProductsInquiry) => void;
	initialInput: ProductsInquiry;
}

const Filter = (props: FilterType) => {
	const { t } = useTranslation();
	const categoryOptions = [
		{ label: t('nav.dogs'), value: ProductCategory.DOG },
		{ label: t('nav.cats'), value: ProductCategory.CAT },
	];
	const typeOptions = [
		{ label: t('ui.food'), value: ProductType.FOOD },
		{ label: t('ui.toys'), value: ProductType.TOY },
		{ label: t('ui.beds'), value: ProductType.BED },
		{ label: t('ui.harnesses'), value: ProductType.HARNESS },
		{ label: t('ui.accessories'), value: ProductType.ACCESSORY },
		{ label: t('ui.other'), value: ProductType.OTHER },
	];

	const { searchFilter, updateSearchFilter, initialInput } = props;
	const device = useDeviceDetect();
	const [filtersOpen, setFiltersOpen] = useState(false);
	const filterPanelId = useId();

	/** STATES **/
	const [searchText, setSearchText] = useState(searchFilter.search.text ?? '');

	/** HANDLERS **/
	const categorySelectHandler = (category: ProductCategory) => {
		const categoryList = searchFilter.search.categoryList ?? [];
		const nextCategories = categoryList.includes(category)
			? categoryList.filter((item) => item !== category)
			: [...categoryList, category];

		updateSearchFilter({
			...searchFilter,
			page: 1,
			search: {
				...searchFilter.search,
				categoryList: nextCategories.length ? nextCategories : undefined,
			},
		});
	};

	const typeSelectHandler = (type: ProductType) => {
		const typeList = searchFilter.search.typeList ?? [];
		const nextTypes = typeList.includes(type)
			? typeList.filter((item) => item !== type)
			: [...typeList, type];

		updateSearchFilter({
			...searchFilter,
			page: 1,
			search: {
				...searchFilter.search,
				typeList: nextTypes.length ? nextTypes : undefined,
			},
		});
	};

	const searchHandler = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		updateSearchFilter({
			...searchFilter,
			page: 1,
			search: {
				...searchFilter.search,
				text: searchText.trim() || undefined,
			},
		});
	};

	const resetFilterHandler = () => {
		setSearchText('');
		updateSearchFilter(initialInput);
	};

	const renderOptions = (
		options: { label: string; value: string }[],
		selected: string[],
		onSelect: (value: string) => void,
	) => (
		<Stack className="product-filter__options" role="group">
			{options.map(({ label, value }) => {
				const isSelected = selected.includes(value);
				return (
					<Button
						key={value}
						variant={isSelected ? 'contained' : 'outlined'}
						className={isSelected ? 'product-filter__option is-selected' : 'product-filter__option'}
						aria-pressed={isSelected}
						onClick={() => onSelect(value)}
					>
						{label}
					</Button>
				);
			})}
		</Stack>
	);

	const renderGroups = () => (
		<>
			<FormControl className="product-filter__group">
				<FormLabel>{t('ui.pet')}</FormLabel>
				{renderOptions(categoryOptions, searchFilter.search.categoryList ?? [], (value) => categorySelectHandler(value as ProductCategory))}
			</FormControl>
			<FormControl className="product-filter__group">
				<FormLabel>{t('ui.productType')}</FormLabel>
				{renderOptions(typeOptions, searchFilter.search.typeList ?? [], (value) => typeSelectHandler(value as ProductType))}
			</FormControl>
		</>
	);

	const renderSearch = () => (
		<Box component="form" className="product-filter__search" onSubmit={searchHandler}>
			<TextField
				fullWidth
				size="small"
				type="search"
				value={searchText}
				onChange={(event) => setSearchText(event.target.value)}
				placeholder={t('nav.search')}
				slotProps={{
					htmlInput: { 'aria-label': t('nav.search') },
					input: { endAdornment: <InputAdornment position="end"><IconButton type="submit" edge="end" aria-label={t('nav.submitSearch')}><SearchRoundedIcon /></IconButton></InputAdornment> },
				}}
			/>
		</Box>
	);

	if (device === 'mobile') {
		/** RENDER MOBILE **/
		return (
			<Stack component="aside" className="product-filter product-filter--mobile">
				<Stack className="product-filter__mobile-toolbar" direction="row">
					{renderSearch()}
					<Button
						className="product-filter__open"
						variant="outlined"
						startIcon={<FilterAltOutlinedIcon />}
						aria-expanded={filtersOpen}
						aria-controls={filterPanelId}
						onClick={() => setFiltersOpen(true)}
					>
						{t('ui.filtersCount', { count: (searchFilter.search.categoryList?.length ?? 0) + (searchFilter.search.typeList?.length ?? 0) })}
					</Button>
				</Stack>
				<Drawer
					anchor="left"
					open={filtersOpen}
					onClose={() => setFiltersOpen(false)}
					className="product-filter__drawer"
					aria-labelledby={`${filterPanelId}-title`}
				>
					<Stack id={filterPanelId} className="product-filter__drawer-content">
						<Stack direction="row" className="product-filter__drawer-heading">
							<FormLabel id={`${filterPanelId}-title`}>{t('ui.filtersCount', { count: (searchFilter.search.categoryList?.length ?? 0) + (searchFilter.search.typeList?.length ?? 0) })}</FormLabel>
							<IconButton aria-label={t('ui.close')} onClick={() => setFiltersOpen(false)}><CloseRoundedIcon /></IconButton>
						</Stack>
						{renderGroups()}
						<Button className="product-filter__reset" variant="outlined" onClick={resetFilterHandler}>{t('ui.resetFilters')}</Button>
					</Stack>
				</Drawer>
			</Stack>
		);
	} else {
		/** RENDER PC **/
		return (
			<Box component="aside" className="product-filter">
				{renderSearch()}
				{renderGroups()}

				<Button className="product-filter__reset" variant="outlined" onClick={resetFilterHandler}>
					{t('ui.resetFilters')}
				</Button>
			</Box>
		);
	}
};

export default Filter;
