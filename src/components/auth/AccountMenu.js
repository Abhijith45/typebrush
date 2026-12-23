"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Box from "@mui/material/Box";
import { useAuth } from "./AuthProvider";
import AppIcon from "@/components/common/AppIcon";
import { SITE_CONTACT_EMAIL } from "@/lib/siteConfig";

function formatSyncTime(ts) {
  if (!ts) return "Not synced yet";
  try {
    return `Synced ${new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  } catch {
    return "Synced";
  }
}

export default function AccountMenu() {
  const {
    user,
    isConfigured,
    isLoading,
    isSyncing,
    lastSyncedAt,
    syncError,
    signInWithGoogle,
    signOut,
    syncNow,
    deleteCloudData
  } = useAuth();

  const [anchorEl, setAnchorEl] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteNotice, setDeleteNotice] = useState(null);

  if (!isConfigured || isLoading) return null;

  if (!user) {
    return (
      <Button
        type="button"
        variant="outlined"
        size="small"
        onClick={signInWithGoogle}
        sx={{
          textTransform: "none",
          fontWeight: 600,
          fontSize: "0.82rem",
          borderColor: "var(--border-color)",
          color: "var(--main-color)",
          px: 1.5,
          py: 0.45,
          minWidth: "auto",
          whiteSpace: "nowrap",
          "&:hover": {
            borderColor: "var(--accent-color)",
            backgroundColor: "var(--sub-alt-color)"
          }
        }}
      >
        Sign in
      </Button>
    );
  }

  const email = user.email || "Signed-in account";
  const initial = email.charAt(0).toUpperCase();
  const menuOpen = Boolean(anchorEl);

  const handleClose = () => setAnchorEl(null);

  const handleSyncClick = async () => {
    handleClose();
    await syncNow();
  };

  const handleDeleteConfirm = async () => {
    setDeleteNotice(null);
    try {
      await deleteCloudData();
      setConfirmOpen(false);
      setDeleteNotice("Cloud records cleared. Local device history is unchanged.");
    } catch {
      setConfirmOpen(false);
    }
  };

  const handleSignOut = async () => {
    handleClose();
    await signOut();
  };

  return (
    <>
      <Button
        type="button"
        id="account-menu-button"
        aria-controls={menuOpen ? "account-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={menuOpen ? "true" : undefined}
        aria-label="Open account and sync menu"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{
          minWidth: "36px",
          height: "36px",
          borderRadius: "999px",
          p: 0,
          backgroundColor: "var(--sub-alt-color)",
          border: "1px solid var(--border-color)",
          color: "var(--main-color)",
          fontWeight: 700,
          fontSize: "0.85rem",
          "&:hover": {
            borderColor: "var(--accent-color)"
          }
        }}
      >
        {initial}
      </Button>

      <Menu
        id="account-menu"
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleClose}
        MenuListProps={{ "aria-labelledby": "account-menu-button" }}
        PaperProps={{
          sx: {
            backgroundColor: "var(--surface-color)",
            color: "var(--main-color)",
            border: "1px solid var(--border-color)",
            minWidth: 240
          }
        }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: "var(--main-color)", wordBreak: "break-all" }}>
            {email}
          </Typography>
          <Typography variant="caption" sx={{ color: "var(--sub-color)", display: "block", mt: 0.25 }}>
            {isSyncing ? "Syncing..." : formatSyncTime(lastSyncedAt)}
          </Typography>
          {syncError ? (
            <Typography variant="caption" sx={{ color: "var(--error-color)", display: "block", mt: 0.5 }}>
              {syncError}
            </Typography>
          ) : null}
          {deleteNotice ? (
            <Typography variant="caption" sx={{ color: "var(--accent-color)", display: "block", mt: 0.5 }}>
              {deleteNotice}
            </Typography>
          ) : null}
        </Box>
        <Divider sx={{ borderColor: "var(--border-color)" }} />
        <MenuItem onClick={handleSyncClick} disabled={isSyncing} sx={{ fontSize: "0.9rem", gap: 1 }}>
          <AppIcon name="refresh" size={16} />
          Sync now
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            setConfirmOpen(true);
          }}
          disabled={isSyncing}
          sx={{ fontSize: "0.9rem", gap: 1, color: "var(--error-color)" }}
        >
          <AppIcon name="delete" size={16} />
          Delete my cloud records
        </MenuItem>
        <Divider sx={{ borderColor: "var(--border-color)" }} />
        <MenuItem onClick={handleSignOut} sx={{ fontSize: "0.9rem", gap: 1 }}>
          <AppIcon name="logout" size={16} />
          Sign out
        </MenuItem>
      </Menu>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        aria-labelledby="delete-cloud-dialog-title"
        PaperProps={{
          sx: {
            backgroundColor: "var(--surface-color)",
            color: "var(--main-color)",
            border: "1px solid var(--border-color)"
          }
        }}
      >
        <DialogTitle id="delete-cloud-dialog-title">Delete my cloud records?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: "var(--text-color)", lineHeight: 1.6 }}>
            This permanently deletes your synced typing results, exam attempts, gym progress, bigram stats, and preferences from Supabase. Your local history on this device is not touched.
          </Typography>
          <Typography variant="body2" sx={{ color: "var(--sub-color)", mt: 1.5, lineHeight: 1.6 }}>
            To remove your Google login entry itself, email{" "}
            <a href={`mailto:${SITE_CONTACT_EMAIL}`} style={{ color: "var(--accent-color)", textDecoration: "underline" }}>
              {SITE_CONTACT_EMAIL}
            </a>{" "}
            from your signed-in address.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={() => setConfirmOpen(false)} sx={{ color: "var(--main-color)" }}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleDeleteConfirm}
            disabled={isSyncing}
            sx={{ color: "var(--error-color)", fontWeight: 600 }}
          >
            Delete cloud records
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
