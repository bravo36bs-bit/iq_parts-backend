const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const Item = sequelize.define("Item", {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  price: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
  },

  code: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  condition: {
    type: DataTypes.ENUM("جديد", "مستخدم"),
    defaultValue: "جديد",
  },

  brand: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  model: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  governorate: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

});

// علاقة: كل قطعة تبع مستخدم
Item.belongsTo(User, { foreignKey: "userId", as: "seller" });
User.hasMany(Item, { foreignKey: "userId", as: "items" });

module.exports = Item;
