import { useQuery } from '@tanstack/react-query';
import { employeeApi } from '@/lib/api';
import type { Employee } from '@/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Users } from 'lucide-react';
import { getInitials } from '@/lib/utils';

interface EmployeeSwitcherProps {
  selectedEmployeeId: number | null;
  onEmployeeChange: (employeeId: number | null) => void;
}

export function EmployeeSwitcher({
  selectedEmployeeId,
  onEmployeeChange,
}: EmployeeSwitcherProps) {
  const { data: employees = [], isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: employeeApi.getAll,
  });

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Users className="h-4 w-4" />
        <span className="text-sm font-medium">Employee:</span>
      </div>
      <Select
        value={selectedEmployeeId?.toString() ?? 'all'}
        onValueChange={(value) =>
          onEmployeeChange(value === 'all' ? null : parseInt(value, 10))
        }
        disabled={isLoading}
      >
        <SelectTrigger className="w-[220px] bg-white dark:bg-slate-900">
          <SelectValue placeholder="Select employee" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                <Users className="h-3 w-3 text-white" />
              </div>
              <span>All Employees</span>
            </div>
          </SelectItem>
          {employees.map((employee: Employee) => (
            <SelectItem key={employee.id} value={employee.id.toString()}>
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-xs text-white font-medium">
                  {getInitials(employee.firstName, employee.lastName)}
                </div>
                <span>
                  {employee.firstName} {employee.lastName}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
