// The Foothold menu in the course Sheet (the Java site had it in ClassDashboard.gs, which the
// Linux lab does not use: it has no lessons, only lab experiments).
// NOT ADAPTED OR TESTED FOR THE LINUX LAB YET: the backend comes after the professor approves the demo.
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Foothold')
    .addItem('Lab dashboard', 'openLabDashboard')                // LabDashboard.gs
    .addSeparator()
    .addItem("Reset a student's password", 'menuResetPassword')  // Passwords.gs
    .addItem('Admin console', 'openAdminConsole')                // Admin.gs
    .addItem('Add a class roster tab', 'addRosterTabFromMenu')   // Roster.gs
    .addToUi();
}
