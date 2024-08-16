export default function setProductTabs() {
  const descriptionTabs = document.querySelectorAll('.description-tabs');

  descriptionTabs?.forEach((section) => {
    const tabs = section.querySelectorAll('.tabs .tab-title');
    const contentsWrapper = section.querySelector('.contents');
    const contents = section.querySelectorAll('.content');

    tabs.forEach((tab) => {
        tab.addEventListener('click', (event) => {
            event.preventDefault();
            const id = tab.getAttribute('data-content');
            const content = contentsWrapper.querySelector(id);
            tabs.forEach((checkTab) => checkTab.classList.remove('-active'));
            contents.forEach((checkContent) => checkContent.classList.remove('-active'));
            tab.classList.add('-active');
            content.classList.add('-active');
        });
    });
});
}
