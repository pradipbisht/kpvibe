import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  Eye,
  Trash2,
  Search,
  Filter,
  Mail,
  Phone,
  Building,
  Calendar,
  MessageSquare,
  User,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Archive,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { contactApi } from "@/api/contactApi";

const AdminContactManagement = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [contactTypeFilter, setContactTypeFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedContact, setSelectedContact] = useState(null);

  // Fetch contacts
  const {
    data: contactsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "contacts",
      currentPage,
      searchTerm,
      statusFilter,
      contactTypeFilter,
    ],
    queryFn: () =>
      contactApi.getAllContacts({
        page: currentPage,
        limit: 20,
        search: searchTerm,
        status: statusFilter,
        contactType: contactTypeFilter,
      }),
    keepPreviousData: true,
  });

  // Fetch contact statistics
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["contactStats"],
    queryFn: contactApi.getContactStats,
  });

  // Update contact mutation
  const updateContactMutation = useMutation({
    mutationFn: ({ id, data }) => contactApi.updateContact(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["contacts"]);
      queryClient.invalidateQueries(["contactStats"]);
      toast.success("Contact updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update contact");
    },
  });

  // Delete contact mutation
  const deleteContactMutation = useMutation({
    mutationFn: contactApi.deleteContact,
    onSuccess: () => {
      queryClient.invalidateQueries(["contacts"]);
      queryClient.invalidateQueries(["contactStats"]);
      toast.success("Contact deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete contact");
    },
  });

  const handleStatusUpdate = (contactId, newStatus) => {
    updateContactMutation.mutate({
      id: contactId,
      data: { status: newStatus },
    });
  };

  const handleDelete = (contactId) => {
    if (window.confirm("Are you sure you want to delete this contact?")) {
      deleteContactMutation.mutate(contactId);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
      read: { color: "bg-blue-100 text-blue-800", label: "Read" },
      replied: { color: "bg-green-100 text-green-800", label: "Replied" },
      archived: { color: "bg-gray-100 text-gray-800", label: "Archived" },
    };

    const config = statusConfig[status] || statusConfig.pending;
    return <Badge className={`${config.color}`}>{config.label}</Badge>;
  };

  const getContactTypeIcon = (type) => {
    const typeConfig = {
      general: MessageSquare,
      business: Building,
      support: User,
      partnership: Mail,
      other: MoreHorizontal,
    };

    const IconComponent = typeConfig[type] || MessageSquare;
    return <IconComponent className="w-4 h-4" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2">Loading contacts...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600 p-8">
        <p>Failed to load contacts. Please try again.</p>
        <Button onClick={() => refetch()} className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {statsData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Contacts
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsData.totalContacts}
                  </p>
                </div>
                <Mail className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {statsData.statusBreakdown.pending}
                  </p>
                </div>
                <XCircle className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Replied</p>
                  <p className="text-2xl font-bold text-green-600">
                    {statsData.statusBreakdown.replied}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    This Month
                  </p>
                  <p className="text-2xl font-bold text-purple-600">
                    {statsData.timeBreakdown.thisMonth}
                  </p>
                </div>
                <Calendar className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Contact Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search contacts by name, email, subject..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
                <option value="archived">Archived</option>
              </select>

              <select
                value={contactTypeFilter}
                onChange={(e) => setContactTypeFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">All Types</option>
                <option value="general">General</option>
                <option value="business">Business</option>
                <option value="support">Support</option>
                <option value="partnership">Partnership</option>
                <option value="other">Other</option>
              </select>

              <Button onClick={() => refetch()} variant="outline" size="sm">
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Contacts Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-3 font-semibold text-gray-700">
                    Contact
                  </th>
                  <th className="text-left p-3 font-semibold text-gray-700">
                    Subject
                  </th>
                  <th className="text-left p-3 font-semibold text-gray-700">
                    Type
                  </th>
                  <th className="text-left p-3 font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="text-left p-3 font-semibold text-gray-700">
                    Date
                  </th>
                  <th className="text-left p-3 font-semibold text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {contactsData?.contacts?.map((contact) => (
                  <tr
                    key={contact._id}
                    className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-3">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <User className="w-8 h-8 text-gray-400 bg-gray-100 rounded-full p-1" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {contact.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {contact.email}
                          </p>
                          {contact.phone && (
                            <p className="text-sm text-gray-500">
                              {contact.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <p className="font-medium text-gray-900">
                        {contact.subject}
                      </p>
                      <p className="text-sm text-gray-500 truncate max-w-xs">
                        {contact.message}
                      </p>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center space-x-2">
                        {getContactTypeIcon(contact.contactType)}
                        <span className="text-sm capitalize">
                          {contact.contactType}
                        </span>
                      </div>
                    </td>
                    <td className="p-3">{getStatusBadge(contact.status)}</td>
                    <td className="p-3">
                      <p className="text-sm text-gray-500">
                        {new Date(contact.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center space-x-2">
                        <Button
                          onClick={() => setSelectedContact(contact)}
                          variant="outline"
                          size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>

                        {contact.status === "pending" && (
                          <Button
                            onClick={() =>
                              handleStatusUpdate(contact._id, "read")
                            }
                            variant="outline"
                            size="sm"
                            className="text-blue-600">
                            Mark Read
                          </Button>
                        )}

                        {contact.status !== "replied" && (
                          <Button
                            onClick={() =>
                              handleStatusUpdate(contact._id, "replied")
                            }
                            variant="outline"
                            size="sm"
                            className="text-green-600">
                            Mark Replied
                          </Button>
                        )}

                        <Button
                          onClick={() => handleDelete(contact._id)}
                          variant="outline"
                          size="sm"
                          className="text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {contactsData?.pagination && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-gray-700">
                Showing{" "}
                {(contactsData.pagination.currentPage - 1) *
                  contactsData.pagination.itemsPerPage +
                  1}{" "}
                to{" "}
                {Math.min(
                  contactsData.pagination.currentPage *
                    contactsData.pagination.itemsPerPage,
                  contactsData.pagination.totalItems
                )}{" "}
                of {contactsData.pagination.totalItems} contacts
              </p>

              <div className="flex space-x-2">
                <Button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={!contactsData.pagination.hasPrevPage}
                  variant="outline"
                  size="sm">
                  Previous
                </Button>
                <Button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={!contactsData.pagination.hasNextPage}
                  variant="outline"
                  size="sm">
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Detail Modal */}
      {selectedContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-screen overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                  Contact Details
                </h2>
                <Button
                  onClick={() => setSelectedContact(null)}
                  variant="outline"
                  size="sm">
                  <XCircle className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Name
                    </label>
                    <p className="text-gray-900">{selectedContact.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Email
                    </label>
                    <p className="text-gray-900">{selectedContact.email}</p>
                  </div>
                  {selectedContact.phone && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Phone
                      </label>
                      <p className="text-gray-900">{selectedContact.phone}</p>
                    </div>
                  )}
                  {selectedContact.company && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Company
                      </label>
                      <p className="text-gray-900">{selectedContact.company}</p>
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Contact Type
                    </label>
                    <p className="text-gray-900 capitalize">
                      {selectedContact.contactType}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Status
                    </label>
                    <div className="mt-1">
                      {getStatusBadge(selectedContact.status)}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Subject
                  </label>
                  <p className="text-gray-900">{selectedContact.subject}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Message
                  </label>
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {selectedContact.message}
                  </p>
                </div>

                <div className="text-sm text-gray-500">
                  <p>
                    Submitted:{" "}
                    {new Date(selectedContact.createdAt).toLocaleString()}
                  </p>
                  <p>IP Address: {selectedContact.ipAddress}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContactManagement;
