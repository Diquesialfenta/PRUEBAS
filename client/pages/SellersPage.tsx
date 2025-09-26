import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function SellersPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Sellers</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">This page was missing in the build. It has been added as a placeholder.</p>
          <p>If you expect a different Sellers page, replace this file with the real implementation.</p>
          <div className="mt-4">
            <Link to="/accounts" className="underline">Go to Accounts</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
