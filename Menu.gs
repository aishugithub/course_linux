// ============================================================
//  MENU.GS - the Foothold menu in the course Sheet.
//  Same Apps Script project as Code.gs; script file name: Menu.
// ============================================================
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Foothold')
    .addItem('Lab dashboard', 'openLabDashboard')                // LabDashboard.gs
    .addItem('Admin console', 'openAdminConsole')                // Admin.gs
    .addSeparator()
    .addItem("Reset a student's password", 'menuResetPassword')  // Passwords.gs
    .addItem('Make a teacher account\u2026', 'menuMakeTeacher')     // Passwords.gs
    .addItem('Remove teacher access\u2026', 'menuRemoveTeacher')    // Passwords.gs
    .addSeparator()
    .addItem('Add a class roster tab', 'addRosterTabFromMenu')   // Roster.gs
    .addItem('Set up the lab tabs and the Drive folder', 'menuSetupLab')   // LabRecords.gs
    .addToUi();
}
