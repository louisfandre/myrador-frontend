import React, { useState, useMemo } from 'react';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from './button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './command';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

interface SectorSelectProps {
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const SECTORS = [
  'Fintech',
  'CleanTech',
  'HealthTech',
  'SaaS',
  'E-commerce',
  'AI/ML',
  'Cybersecurity',
  'EdTech',
  'PropTech',
  'AgriTech',
  'Mobility',
  'Energy',
  'Manufacturing',
  'Retail',
  'Food & Beverage',
  'Fashion',
  'Entertainment',
  'Gaming',
  'Sports',
  'Travel',
  'Real Estate',
  'Insurance',
  'Banking',
  'Logistics',
  'Transportation',
  'Construction',
  'Mining',
  'Agriculture',
  'Pharmaceuticals',
  'Biotechnology',
  'Aerospace',
  'Defense',
  'Telecommunications',
  'Media',
  'Consulting',
  'Legal',
  'Accounting',
  'Human Resources',
  'Marketing',
  'Advertising',
  'Public Relations',
  'Other'
];

export const SectorSelect: React.FC<SectorSelectProps> = ({
  value,
  onValueChange,
  placeholder = "Sélectionner un secteur...",
  className
}) => {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const filteredSectors = useMemo(() => {
    if (!searchValue) return SECTORS;
    return SECTORS.filter(sector =>
      sector.toLowerCase().includes(searchValue.toLowerCase())
    );
  }, [searchValue]);

  const selectedSector = SECTORS.find(sector => sector === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between text-left font-normal",
            !value && "text-muted-foreground",
            className
          )}
        >
          {selectedSector ? selectedSector : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <CommandInput
              placeholder="Rechercher un secteur..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <CommandList>
            <CommandEmpty>Aucun secteur trouvé.</CommandEmpty>
            <CommandGroup>
              {filteredSectors.map((sector) => (
                <CommandItem
                  key={sector}
                  value={sector}
                  onSelect={(currentValue: string) => {
                    onValueChange(currentValue === value ? '' : currentValue);
                    setOpen(false);
                    setSearchValue('');
                  }}
                  className="flex items-center justify-between"
                >
                  <span>{sector}</span>
                  <Check
                    className={cn(
                      "ml-auto h-4 w-4",
                      value === sector ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
