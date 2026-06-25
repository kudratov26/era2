import { Chip } from "@/shared/ui/era"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select"
import { Input } from "@/shared/ui/input"
import { Search } from "lucide-react"
import { FilterType, SortType } from "../model/queueReducer"

export interface QueueToolbarProps {
    filter: FilterType;
    sort: SortType;
    search: string;
    onFilterChange: (filter: FilterType) => void;
    onSortChange: (sort: SortType) => void;
    onSearchChange: (search: string) => void;
}

const filters: { value: FilterType; label: string }[] = [
    { value: "all", label: "Все" },
    { value: "queued", label: "В очереди" },
    { value: "running", label: "Идёт" },
    { value: "done", label: "Готово" },
    { value: "failed", label: "Ошибка" },
];

const sortOptions = [
    { label: 'Сначала новые', value: 'newest' },
    { label: 'Сначала старые', value: 'oldest' },
    { label: 'По типу', value: 'type' },
    { label: 'По статусу', value: 'status' },
    { label: 'По прогрессу', value: 'progress' },
    { label: 'По длительности', value: 'duration' },
]

export const QueueToolbar: React.FC<QueueToolbarProps> = ({
    filter,
    sort,
    search,
    onFilterChange,
    onSortChange,
    onSearchChange,
}) => {
    return (
        <div className="flex flex-col gap-3 mt-5 md:mt-6 md:flex-row md:items-center md:gap-[34px]">

            {/* Filters — wrap на мобилке */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide md:flex-wrap">
                {filters.map((filterOption) => (
                    <Chip
                        key={filterOption.value}
                        active={filter === filterOption.value}
                        onClick={() => onFilterChange(filterOption.value)}
                    >
                        {filterOption.label}
                    </Chip>
                ))}
            </div>

            {/* Search + Sort — на мобилке колонкой, на десктопе рядом */}
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Поиск..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="bg-card h-[34px] pl-9 rounded-full w-full"
                    />
                </div>
                <Select value={sort} onValueChange={(value) => onSortChange(value as SortType)}>
                    <SelectTrigger className="bg-card h-[34px] text-muted-foreground w-full md:w-fit rounded-full">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {sortOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
}

export default QueueToolbar