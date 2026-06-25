import { Button } from "@/shared/ui/button"
import { Chip } from "@/shared/ui/era"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select"
import { Input } from "@/shared/ui/input"
import { Search } from "lucide-react"
import { useQueue } from "../model/useQueue"

const QueueToolbar = () => {
    const { filter, setFilter, sort, setSort, search, setSearch } = useQueue()

    const filters = [
        { label: 'Все', value: 'all' },
        { label: 'В очереди', value: 'queued' },
        { label: 'Идёт', value: 'running' },
        { label: 'Готово', value: 'done' },
        { label: 'Ошибки', value: 'failed' },
    ]

    const sortOptions = [
        { label: 'Сначала новые', value: 'newest' },
        { label: 'Сначала старые', value: 'oldest' },
        { label: 'По типу', value: 'type' },
        { label: 'По статусу', value: 'status' },
        { label: 'По прогрессу', value: 'progress' },
        { label: 'По длительности', value: 'duration' },
    ]

    return (
        <div className="flex flex-col md:flex-row mt-6 gap-4 md:gap-[34px]">
            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
                {filters.map((filterOption) => (
                    <Chip
                        key={filterOption.value}
                        active={filter === filterOption.value}
                        onClick={() => setFilter(filterOption.value as any)}
                    >
                        {filterOption.label}
                    </Chip>
                ))}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Поиск..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="bg-card h-[34px] pl-9 rounded-full w-64"
                    />
                </div>

                {/* Sort */}
                <Select value={sort} onValueChange={(value) => setSort(value as any)}>
                    <SelectTrigger className="bg-card h-[34px] text-muted-foreground w-fit rounded-full">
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