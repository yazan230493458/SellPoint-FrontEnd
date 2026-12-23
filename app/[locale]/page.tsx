import React from "react";
import Background from "./components/main/Background";
import Header from "./components/main/Header";
import Aside from "./components/main/Aside";
import PageContent from "./components/main/PageContent";
import Main from "./components/main/Main";
import SiteFooter from "./components/legal/SiteFooter";

const HomePage = () => {
  return (
    <>
      <Background />
      <PageContent>
        <Header inHome />
        <Aside />
        <Main />
        <SiteFooter />
      </PageContent>
    </>
  );
};

export default HomePage;
