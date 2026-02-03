'use client';

import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function AdminReportsPage() {
  const reports = [
    { id: 1, type: 'Inappropriate Content', target: 'Listing #105', reporter: 'User A', status: 'pending', date: '2023-05-20' },
    { id: 2, type: 'Scam', target: 'User B', reporter: 'User C', status: 'investigating', date: '2023-05-19' },
    { id: 3, type: 'Harassment', target: 'Message #88', reporter: 'User D', status: 'resolved', date: '2023-05-18' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports & Moderation</h1>
          <p className="text-muted-foreground">Handle user reports and content moderation.</p>
        </div>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Reporter</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((report) => (
              <TableRow key={report.id}>
                <TableCell className="font-medium">{report.type}</TableCell>
                <TableCell>{report.target}</TableCell>
                <TableCell>{report.reporter}</TableCell>
                <TableCell>
                  <Badge variant={
                    report.status === 'pending' ? 'destructive' : 
                    report.status === 'resolved' ? 'default' : 'secondary'
                  }>
                    {report.status}
                  </Badge>
                </TableCell>
                <TableCell>{report.date}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="outline">Review</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
