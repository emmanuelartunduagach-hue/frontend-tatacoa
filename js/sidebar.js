const sidebar = document.querySelector(".sidebar");
const mainContent = document.querySelector(".main-content");
const toggleSidebarButton = document.getElementById("toggleSidebar");

if(toggleSidebarButton && sidebar){
    toggleSidebarButton.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");

        if(mainContent){
            mainContent.classList.toggle("expanded");
        }
    });
}
