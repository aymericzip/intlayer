# Sourced (not executed) by the mailpit and backend services.
#
# MAIL_CATCHER=true turns on the bundled Mailpit: every email the backend sends
# is captured and shown on the web UI (:8025) instead of being delivered. Meant
# for local evaluation and first-run setup, not for real users.

# Tells whether the opt-in mail catcher is enabled (case-insensitive "true").
mail_catcher_enabled() {
  case "${MAIL_CATCHER:-}" in
    [Tt][Rr][Uu][Ee]) return 0 ;;
    *) return 1 ;;
  esac
}

# SMTP endpoint of the bundled Mailpit, never exposed outside the container.
MAIL_CATCHER_SMTP_HOST=127.0.0.1
MAIL_CATCHER_SMTP_PORT=1025
