"use client";

import React, { useState, useEffect } from "react";
import { User, Conversation, DirectParticipant } from "@/lib/types";
import { api } from "@/lib/api";
import {
  Users,
  X,
  Shield,
  ShieldAlert,
  UserPlus,
  UserMinus,
  Edit2,
  Check,
  LogOut,
  Search,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface GroupManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversation: Conversation;
  currentUser: User | null;
  onConversationUpdated: (updated: Conversation) => void;
  onLeftGroup: (conversationId: string) => void;
}

export const GroupManagementModal: React.FC<GroupManagementModalProps> = ({
  isOpen,
  onClose,
  conversation,
  currentUser,
  onConversationUpdated,
  onLeftGroup,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [groupName, setGroupName] = useState(conversation.name || "");
  const [isSavingName, setIsSavingName] = useState(false);

  const [isAddingMembers, setIsAddingMembers] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedToAdd, setSelectedToAdd] = useState<User[]>([]);
  const [isSavingAdd, setIsSavingAdd] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setGroupName(conversation.name || "");
      setIsEditingName(false);
      setIsAddingMembers(false);
      setSelectedToAdd([]);
      setError(null);
      setActionLoadingId(null);
    }
  }, [isOpen, conversation]);

  const isAdmin = Boolean(
    currentUser?._id && conversation.admins?.includes(currentUser._id)
  );

  const participants: DirectParticipant[] = (conversation.participants || []).map(
    (p) => (typeof p === "string" ? { _id: p, name: "User", phone: "" } : p)
  );

  const handleRename = async () => {
    const clean = groupName.trim();
    if (!clean || clean === conversation.name) {
      setIsEditingName(false);
      return;
    }
    setIsSavingName(true);
    setError(null);
    try {
      const updated = await api.renameGroup(conversation._id, clean);
      onConversationUpdated(updated);
      setIsEditingName(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to rename group";
      setError(msg);
    } finally {
      setIsSavingName(false);
    }
  };

  const handlePromoteAdmin = async (userId: string) => {
    setActionLoadingId(`promote-${userId}`);
    setError(null);
    try {
      const updated = await api.promoteGroupAdmin(conversation._id, userId);
      onConversationUpdated(updated);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to promote admin";
      setError(msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;
    setActionLoadingId(`remove-${userId}`);
    setError(null);
    try {
      const updated = await api.removeGroupParticipant(conversation._id, userId);
      onConversationUpdated(updated);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to remove member";
      setError(msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleLeaveGroup = async () => {
    if (!currentUser?._id) return;
    if (!confirm("Are you sure you want to leave this group?")) return;
    setActionLoadingId("leave");
    setError(null);
    try {
      await api.removeGroupParticipant(conversation._id, currentUser._id);
      onLeftGroup(conversation._id);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to leave group";
      setError(msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setError(null);
      try {
        const data = await api.searchUsers(searchQuery);
        const existingIds = new Set(participants.map((p) => p._id));
        setSearchResults(data.filter((u) => !existingIds.has(u._id)));
      } catch {
        // silent
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, participants]);

  const handleAddParticipantsSubmit = async () => {
    if (selectedToAdd.length === 0) return;
    setIsSavingAdd(true);
    setError(null);
    try {
      const updated = await api.addGroupParticipants(
        conversation._id,
        selectedToAdd.map((u) => u._id)
      );
      onConversationUpdated(updated);
      setIsAddingMembers(false);
      setSelectedToAdd([]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to add members";
      setError(msg);
    } finally {
      setIsSavingAdd(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Group Information</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Group Header Info & Rename */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex-1">
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-0.5">
                Group Name
              </span>
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="flex-1 px-2.5 py-1 bg-white dark:bg-slate-900 border border-purple-500 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={handleRename}
                    disabled={isSavingName}
                    className="p-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition-colors"
                  >
                    {isSavingName ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setGroupName(conversation.name || "");
                      setIsEditingName(false);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {conversation.name || "Group"}
                  </span>
                  {isAdmin && (
                    <button
                      onClick={() => setIsEditingName(true)}
                      className="p-1 rounded text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                      title="Rename Group"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="text-right">
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-purple-700 dark:text-purple-300 font-medium">
                {participants.length} Members
              </span>
            </div>
          </div>

          {/* Add Members Section */}
          {isAdmin && (
            <div>
              {!isAddingMembers ? (
                <button
                  onClick={() => setIsAddingMembers(true)}
                  className="w-full py-2 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-purple-700 dark:text-purple-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Participants</span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2.5 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-800 dark:text-white">Add Contacts</span>
                    <button
                      onClick={() => {
                        setIsAddingMembers(false);
                        setSelectedToAdd([]);
                      }}
                      className="text-slate-400 hover:text-slate-900"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search users to add..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-7 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                    {isSearching && (
                      <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-purple-600 animate-spin" />
                    )}
                  </div>

                  {/* Selected badges */}
                  {selectedToAdd.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {selectedToAdd.map((u) => (
                        <span
                          key={u._id}
                          className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200"
                        >
                          {u.name}
                          <button
                            onClick={() =>
                              setSelectedToAdd(selectedToAdd.filter((x) => x._id !== u._id))
                            }
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Search results */}
                  <div className="max-h-28 overflow-y-auto space-y-1">
                    {searchResults.map((u) => {
                      const isSel = selectedToAdd.some((x) => x._id === u._id);
                      return (
                        <button
                          key={u._id}
                          onClick={() => {
                            if (isSel) {
                              setSelectedToAdd(selectedToAdd.filter((x) => x._id !== u._id));
                            } else {
                              setSelectedToAdd([...selectedToAdd, u]);
                            }
                          }}
                          className={`w-full flex items-center justify-between p-1.5 rounded text-xs ${
                            isSel
                              ? "bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200"
                              : "hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          <div>
                            <span className="font-medium">{u.name}</span>
                            <span className="text-[10px] text-slate-400 ml-2 font-mono">{u.phone}</span>
                          </div>
                          <span className="text-purple-600 font-bold">{isSel ? "✓" : "+"}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={handleAddParticipantsSubmit}
                    disabled={isSavingAdd || selectedToAdd.length === 0}
                    className="w-full py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    {isSavingAdd ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <span>Confirm & Add ({selectedToAdd.length})</span>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Members List */}
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1.5">
              Participants List
            </span>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {participants.map((member) => {
                const isMemberAdmin = conversation.admins?.includes(member._id);
                const isCurrent = currentUser?._id === member._id;

                return (
                  <div
                    key={member._id}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 text-purple-700 dark:text-purple-300 font-bold flex items-center justify-center text-xs">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <span>{member.name}</span>
                          {isCurrent && (
                            <span className="text-[10px] text-slate-400">(You)</span>
                          )}
                          {isMemberAdmin && (
                            <span className="inline-flex items-center gap-0.5 px-1 rounded text-[9px] bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-medium">
                              <Shield className="w-2.5 h-2.5" />
                              Admin
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">{member.phone}</div>
                      </div>
                    </div>

                    {isAdmin && !isCurrent && (
                      <div className="flex items-center gap-1">
                        {!isMemberAdmin && (
                          <button
                            onClick={() => handlePromoteAdmin(member._id)}
                            disabled={actionLoadingId === `promote-${member._id}`}
                            title="Promote to Admin"
                            className="p-1 rounded text-slate-400 hover:text-purple-600 dark:hover:text-purple-400"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleRemoveMember(member._id)}
                          disabled={actionLoadingId === `remove-${member._id}`}
                          title="Remove from group"
                          className="p-1 rounded text-slate-400 hover:text-red-500"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer with Leave Button */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
          <button
            onClick={handleLeaveGroup}
            disabled={actionLoadingId === "leave"}
            className="px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Leave Group</span>
          </button>

          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
