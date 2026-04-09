import setFaq from './pages/faq';
import handleTermsTabsTop from './pages/abas_superiores';
//addImports

import setTopBar from "../components/topBar";

const Page = {
  init: function () {
    var _this = this;

    setTopBar();

    setFaq()
handleTermsTabsTop()
		//calls

  },
};

window.addEventListener('DOMContentLoaded', () => {
  Page.init()
})
