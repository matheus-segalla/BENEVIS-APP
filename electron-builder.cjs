
module.exports = {
  appId: "com.constro-shop-manager.app",
  productName: "Constro Shop Manager",
  directories: {
    output: "release/"
  },
  files: [
    "dist/**/*",
    "electron/**/*"
  ],
  win: {
    target: [
      {
        target: "nsis",
        arch: ["x64"]
      }
    ],
    icon: "public/favicon.ico"
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    shortcutName: "Constro Shop Manager"
  },
  mac: {
    category: "public.app-category.business",
    icon: "public/favicon.ico",
    target: ["dmg"]
  },
  linux: {
    target: ["AppImage"],
    category: "Office"
  }
};
