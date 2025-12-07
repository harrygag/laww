import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, orderBy, onSnapshot, QueryConstraint } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../hooks/useAuth';
import { Case, CaseFilters, CaseSort, CaseStatus } from '../types/case';

interface CaseListProps {
  filters: CaseFilters;
  sort: CaseSort;
}

export default function CaseList({ filters, sort }: CaseListProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Build query constraints
    const constraints: QueryConstraint[] = [
      where('userId', '==', user.uid),
    ];

    // Add status filter
    if (filters.status) {
      constraints.push(where('status', '==', filters.status));
    }

    // Add case type filter
    if (filters.caseType) {
      constraints.push(where('caseType', '==', filters.caseType));
    }

    // Add sorting
    constraints.push(orderBy(sort.field, sort.direction));

    const q = query(collection(db, 'cases'), ...constraints);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const casesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Case[];

        // Apply search filter (client-side since Firestore doesn't support text search)
        let filteredCases = casesData;
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          filteredCases = casesData.filter(
            (c) =>
              c.name.toLowerCase().includes(searchLower) ||
              c.plaintiff?.toLowerCase().includes(searchLower) ||
              c.defendant?.toLowerCase().includes(searchLower)
          );
        }

        setCases(filteredCases);
        setLoading(false);
      },
      (err) => {
        console.error('Error loading cases:', err);
        setError(err.message || 'Failed to load cases');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, filters, sort]);

  const getStatusColor = (status: CaseStatus) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Draft':
        return 'bg-gray-100 text-gray-800';
      case 'Closed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  if (cases.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No cases found</h3>
        <p className="mt-1 text-sm text-gray-500">
          {filters.search || filters.status || filters.caseType
            ? 'Try adjusting your filters'
            : 'Get started by creating a new case'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Desktop table view */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Case Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Parties
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date Created
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {cases.map((caseItem) => (
              <tr
                key={caseItem.id}
                onClick={() => navigate(`/case/${caseItem.id}`)}
                className="hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{caseItem.name}</div>
                  {caseItem.courtDocket && (
                    <div className="text-sm text-gray-500">{caseItem.courtDocket}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{caseItem.caseType}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">{caseItem.plaintiff}</div>
                  <div className="text-sm text-gray-500">v. {caseItem.defendant}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(caseItem.status)}`}>
                    {caseItem.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(caseItem.dateCreated)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card view */}
      <div className="md:hidden divide-y divide-gray-200">
        {cases.map((caseItem) => (
          <div
            key={caseItem.id}
            onClick={() => navigate(`/case/${caseItem.id}`)}
            className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="font-medium text-gray-900">{caseItem.name}</div>
              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(caseItem.status)}`}>
                {caseItem.status}
              </span>
            </div>
            <div className="text-sm text-gray-600 mb-1">{caseItem.caseType}</div>
            <div className="text-sm text-gray-500">
              {caseItem.plaintiff} v. {caseItem.defendant}
            </div>
            <div className="text-xs text-gray-400 mt-2">
              {formatDate(caseItem.dateCreated)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
