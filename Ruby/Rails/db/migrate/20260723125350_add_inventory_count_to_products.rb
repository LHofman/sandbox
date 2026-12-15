class AddInventoryCountToProducts < ActiveRecord::Migration[8.1]
  def change
    add_column :products, :inventory_count, :integern, default: 0
  end
end
